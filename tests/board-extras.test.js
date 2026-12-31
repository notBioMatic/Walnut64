import test from "node:test";
import assert from "node:assert/strict";
import { barAllowed, barState, fetchPortraits } from "../src/board-extras.js";
import { sanitizePreferences, sanitizeRecord } from "../src/storage.js";
import { readGame } from "../src/analysis.js";

test("evaluation is opt-out locally and never available during live LAN play", () => {
  const defaults = { evalBar: true };
  assert.equal(sanitizePreferences({}, defaults).evalBar, true);
  assert.equal(
    sanitizePreferences({ evalBar: false }, defaults).evalBar,
    false,
  );
  assert.equal(
    sanitizePreferences({ evalBar: "false" }, defaults).evalBar,
    true,
  );
  assert.equal(barAllowed(false, "review", "Draw"), false);
  assert.equal(barAllowed(true, "lan", ""), false);
  assert.equal(barAllowed(true, "lan", "White wins"), true);
  for (const mode of ["cpu", "local", "review"])
    assert.ok(barAllowed(true, mode, ""));
});

test("flip changes geometry, never the score or which side is ahead", () => {
  const w = barState({ cp: -350 }, "w"),
    b = barState({ cp: -350 }, "b");
  assert.equal(w.white, b.white);
  assert.ok(w.white < 50 && w.white > 0);
  assert.equal(b.ahead, "b");
  assert.equal(b.text, "3.5");
  assert.notEqual(w.flipped, b.flipped);
  assert.equal(barState({ cp: 0 }, "w").white, 50);
  assert.equal(barState(undefined, "w").text, "…");
  assert.equal(barState({ cp: 10000, mate: 2 }, "b").text, "M2");
  assert.equal(barState({ cp: -10000, mated: true }, "w").text, "0–1");
  assert.equal(barState({ cp: 10000, mated: true }, "w").white, 100);
});

test("portrait lookups are serial, tolerate a missing photo, and skip missing flair", async () => {
  const calls = [];
  const ask = async (query) => {
    calls.push(query);
    throw Error("offline");
  };
  const players = { white: "Alpha", black: "Bravo", site: "Chess.com" };
  await fetchPortraits(players, {}, ask, assert.fail);
  players.site = "Lichess";
  await fetchPortraits(
    players,
    { blackFlair: "food-drink.waffle" },
    ask,
    assert.fail,
  );
  assert.deepEqual(
    calls.map((q) => q.username),
    ["Alpha", "Bravo", "Bravo"],
  );
  assert.equal(calls[2].flair, "food-drink.waffle");
});

test("saved profiles allow small local thumbnails, never remote image URLs", () => {
  const record = readGame("1. e4 e5 1-0");
  const image = "data:image/webp;base64,UklGRiIAAABXRUJQVlA4IA==";
  record.players = {
    white: "Alpha",
    black: "Bravo",
    site: "Chess.com",
    whiteImage: image,
    blackImage: "https://example.com/pic.png",
  };
  const saved = sanitizeRecord(record);
  assert.equal(saved.players.whiteImage, image);
  assert.equal(saved.players.blackImage, undefined);
  record.players.whiteImage = image + "A".repeat(8192);
  assert.equal(sanitizeRecord(record).players.whiteImage, undefined);
  assert.equal(sanitizeRecord(record).players.white, "Alpha");
});
