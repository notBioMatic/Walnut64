import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { grade } from "../src/analysis.js";
import { explain, variation } from "../src/coach.js";
import { graphY } from "../src/graph.js";
import { describeGame, importOnline } from "../src/online.js";
import { sanitizeRecord } from "../src/storage.js";

const play = (moves) => {
  const game = new Chess();
  return moves
    .split(" ")
    .map((m) => game.move(m))
    .at(-1);
};
test("the evaluation curve stays centered and leaves headroom on both sides", () => {
  assert.equal(graphY(0), 0.5);
  for (const cp of [1, 500, 900, 1500, 10000, 1e9]) {
    assert.ok(graphY(cp) > 0.14 && graphY(-cp) < 0.86);
    assert.ok(Math.abs(graphY(cp) + graphY(-cp) - 1) < 1e-9);
    assert.ok(graphY(cp) < graphY(cp / 2));
  }
});
test("import preserves the correct perspective, identities and stable game ID", () => {
  const row = {
    id: "li-8abc1234",
    date: 1711123456000,
    pgn: '[White "Aida"]\n[Black "Test-Player"]\n[Result "1-0"]\n[TimeControl "180+2"]\n\n1. e4 e5 2. Nf3 1-0',
  };
  const info = describeGame(row, "Lichess", "test-PLAYER");
  assert.equal(info.pace, "3+2");
  const game = sanitizeRecord(importOnline(row, info));
  assert.equal(game.id, row.id);
  assert.equal(game.side, "b");
  assert.equal(game.players.white, "Aida");
  assert.equal(game.players.site, "Lichess");
  assert.equal(game.date, row.date);
  assert.equal(game.moves.at(-1), "g1f3");
  assert.equal(describeGame(row, "Lichess", "other"), null);
  assert.equal(
    describeGame(
      { ...row, pgn: row.pgn.replace("Aida", "<b>") },
      "Chess.com",
      "Test-Player",
    ),
    null,
  );
  assert.equal(
    sanitizeRecord({
      ...game,
      players: { ...game.players, black: "bad\nname" },
    }).players,
    undefined,
  );
});
test("only legal moves in the current engine variation are explained", () => {
  const start = new Chess().fen();
  assert.deepEqual(
    variation(start, { best: "e2e4", pv: ["e2e4", "e7e5", "e4e6"] }).map(
      (m) => m.san,
    ),
    ["e4", "e5"],
  );
  assert.deepEqual(
    variation(start, { best: "d2d4", pv: ["e2e4", "e7e5"] }).map((m) => m.san),
    ["d4"],
  );
});
test("a blunder explains mate and compares the reply with the better line", () => {
  const m = play("f3 e5 g4");
  const before = { best: "e2e4", cp: -40, pv: ["e2e4", "b8c6"] },
    after = { cp: -10000, mate: -1, best: "d8h4", san: "Qh4#" };
  const report = explain(m, before, after, grade(before, after, m));
  assert.match(report.reason, /g4.*mate.*Qh4#/);
  assert.deepEqual(report.lines, [
    ["Possible reply", "Qh4#"],
    ["Best line", "e4 Nc6"],
  ]);
  const mate = play("f3 e5 g4 Qh4#");
  assert.match(
    explain(mate, after, { mated: true }, { label: "Best" }).reason,
    /checkmate/,
  );
});
test("explains castling, development and an undefended queen", () => {
  const castle = play("e4 e5 Nf3 Nc6 Bc4 Bc5 O-O");
  assert.match(
    explain(castle, { best: castle.lan }, { cp: 0 }, { label: "Best" }).reason,
    /Castling/,
  );
  const knight = play("Nf3");
  assert.match(
    explain(knight, { best: "d2d4" }, { cp: 12 }, { label: "Good" }).reason,
    /develops/,
  );
  const queen = play("e4 e5 Qh5 Nc6 Qg4 Nf6 Qxg7");
  const before = { best: "g4h4", cp: 0 },
    after = { best: "f8g7", cp: -750 };
  assert.match(
    explain(queen, before, after, grade(before, after, queen)).reason,
    /Queen.*g7.*Bxg7/,
  );
});
