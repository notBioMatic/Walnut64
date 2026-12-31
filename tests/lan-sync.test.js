import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { applyReplay } from "../src/lan-sync.js";

const state = (base, moves, full = false) => ({
  base,
  full,
  moves,
  ready: true,
  result: "",
  side: "w",
});

test("a mismatched partial delta leaves the local position intact", () => {
  const game = new Chess();
  const line = [game.move("e4")];
  const fen = game.fen();
  const replay = applyReplay(game, line, state(0, ["e7e5"]));
  assert.equal(replay.status, "mismatch");
  assert.equal(game.fen(), fen);
  assert.equal(line.length, 1);
});

test("full and matching partial replays produce valid positions", () => {
  const initial = new Chess();
  const full = applyReplay(initial, [], state(0, ["e2e4", "e7e5"], true));
  assert.equal(full.status, "ok");
  assert.equal(full.line.length, 2);

  const partial = applyReplay(full.game, full.line, state(2, ["g1f3"]));
  assert.equal(partial.status, "ok");
  assert.equal(partial.line.length, 3);
  assert.equal(partial.game.turn(), "b");
});

test("illegal full replay data is rejected without mutating current state", () => {
  const game = new Chess();
  const fen = game.fen();
  const replay = applyReplay(game, [], state(0, ["e7e4"], true));
  assert.equal(replay.status, "invalid");
  assert.equal(game.fen(), fen);
});

test("an invalid partial batch is rolled back without losing local history", () => {
  const game = new Chess();
  const line = [game.move("e4")];
  const fen = game.fen();
  const replay = applyReplay(game, line, state(1, ["e7e5", "d7d5"]));
  assert.equal(replay.status, "invalid");
  assert.equal(game.fen(), fen);
  assert.equal(line.length, 1);
});
