import test from "node:test";
import assert from "node:assert/strict";
import { readGame, scoreLine, grade } from "../src/analysis.js";
import { sanitizePreferences, sanitizeRecord } from "../src/storage.js";
test("normalizes engine scores to White and ignores bounds", () => {
  assert.deepEqual(scoreLine("info depth 8 score cp 24", "b"), { cp: -24 });
  assert.equal(scoreLine("info score cp 13 lowerbound", "w"), null);
  assert.equal(scoreLine("info score mate -2", "b").mate, 2);
});
test("loss and best moves use the correct perspective", () => {
  assert.equal(
    grade({ cp: 0 }, { cp: 500 }, { color: "b", lan: "e7e5" }).label,
    "Blunder",
  );
  assert.equal(
    grade({ cp: 0 }, { cp: -150 }, { color: "w", lan: "a2a4" }).label,
    "Mistake",
  );
  assert.equal(
    grade({ cp: 0, best: "a2a4" }, { cp: -900 }, { color: "w", lan: "a2a4" })
      .accuracy,
    100,
  );
});
test("accepts legal PGN main lines, rejects bad imports and validates custom times", () => {
  const x = readGame("1. e4 e5 2. Nf3 Nc6 *");
  assert.equal(x.moves.at(-1), "b8c6");
  assert.throws(() => readGame("1. e5 *"));
  assert.throws(() => readGame("1. e4 e5 2. Qa8 *"));
  assert.ok(sanitizeRecord({ ...x, pace: "7+4" }));
  assert.equal(sanitizeRecord({ ...x, pace: "0+0" }), null);
  assert.equal(sanitizeRecord({ ...x, pace: "5+999" }), null);
  const p = sanitizePreferences(
    { mix: { Tick: 30, Move: -7 }, pack: "Wood" },
    { mix: {} },
  );
  assert.equal(p.mix.Tick, 30);
  assert.equal(p.mix.Move, undefined);
});
test("paused computer games survive a save and LAN games cannot be paused", () => {
  const record = {
    ...readGame("1. e4 *"),
    mode: "cpu",
    pace: "12+8",
    paused: true,
  };
  assert.ok(sanitizeRecord(record).paused);
  assert.equal(sanitizeRecord({ ...record, mode: "lan" }).paused, undefined);
});
test("PGN main line preserves a checkmate and skips variations", () => {
  const record = readGame("1. f3 (1. e4) e5 2. g4 Qh4# 0-1");
  assert.deepEqual(record.moves, ["f2f3", "e7e5", "g2g4", "d8h4"]);
  assert.equal(record.result, "Black wins · Imported PGN");
  assert.throws(() =>
    readGame('[SetUp "1"]\n[FEN "8/8/4k3/8/8/4K3/8/8 w - - 0 1"]\n\n1. Kd3 *'),
  );
});

test("review links use one-based plies for both sides during partial analysis", async () => {
  const { summarize } = await import("../src/analysis.js");
  const results = summarize([
    ,
    { label: "Best" },
    { label: "Blunder" },
    { label: "Good" },
    { label: "Blunder" },
  ]);
  assert.deepEqual(results.get("Best"), [[1], []]);
  assert.deepEqual(results.get("Blunder"), [[], [2, 4]]);
  assert.deepEqual(results.get("Mistake"), [[], []]);
});
