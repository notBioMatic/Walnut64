import test from "node:test";
import assert from "node:assert/strict";
import {
  safeLANResult,
  sanitizeLibrary,
  sanitizePreferences,
  sanitizeRecord,
} from "../src/storage.js";

const defaults = {
  level: 3,
  theme: "Walnut",
  pieces: "Carved",
  arrow: true,
  grain: true,
  design: 2,
  sound: true,
  volume: 65,
  coords: true,
  dots: true,
  rotate: false,
};

const record = {
  mode: "cpu",
  side: "w",
  pace: "5+0",
  level: 4,
  clock: [300000, 300000],
  stamps: [[300000, 300000]],
  moves: ["e2e4"],
  result: "",
  date: 1,
  id: "game-1",
};

test("preferences accept supported values and ignore unsafe or invalid fields", () => {
  const input = JSON.parse(
    '{"__proto__":{"polluted":true},"level":11,"volume":-1,"rotate":"yes","theme":"Midnight","design":1}',
  );
  const prefs = sanitizePreferences(input, defaults);
  assert.equal(prefs.level, defaults.level);
  assert.equal(prefs.volume, defaults.volume);
  assert.equal(prefs.rotate, defaults.rotate);
  assert.equal(prefs.theme, "Walnut");
  assert.equal({}.polluted, undefined);
  assert.equal(Object.getPrototypeOf(prefs), Object.prototype);
});

test("record validation rejects bad clocks, levels, moves, and malformed arrays", () => {
  assert.deepEqual(sanitizeRecord(record), record);
  assert.equal(sanitizeRecord({ ...record, level: 0 }), null);
  assert.equal(sanitizeRecord({ ...record, clock: [Infinity, 300000] }), null);
  assert.equal(sanitizeRecord({ ...record, moves: ["e2e4<script>"] }), null);
  assert.equal(sanitizeRecord({ ...record, stamps: [] }), null);
});

test("library validation drops malformed entries and caps retained records", () => {
  const items = Array.from({ length: 52 }, (_, i) => ({
    ...record,
    id: `game-${i}`,
  }));
  items[1] = { ...record, id: "bad", side: "x" };
  const valid = sanitizeLibrary(items);
  assert.equal(valid.length, 50);
  assert.equal(valid.some((item) => item.id === "bad"), false);
});

test("server-provided results are allowlisted before HTML rendering", () => {
  assert.equal(
    safeLANResult('<img src=x onerror="alert(1)">'),
    "Game ended · Result unavailable",
  );
  assert.equal(safeLANResult("Black wins · Resignation"), "Black wins · Resignation");
  assert.equal(
    safeLANResult("Draw · ThreefoldRepetition"),
    "Draw · ThreefoldRepetition",
  );
});
