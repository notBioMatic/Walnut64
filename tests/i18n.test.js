import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { locales, messages, moveCount, tr } from "../src/i18n.js";
import { sanitizePreferences } from "../src/storage.js";

test("each UI message has three nonempty translations and matching placeholders", () => {
  for (const [key, values] of messages) {
    assert.equal(values.length, locales.length - 1, key);
    for (const value of values) {
      assert.ok(value.trim(), key);
      assert.deepEqual(value.match(/{\w+}/g), key.match(/{\w+}/g), key);
    }
  }
  const html = readFileSync(
    new URL("../app/index.html", import.meta.url),
    "utf8",
  );
  for (const [, key] of html.matchAll(/(?:title|aria-label)="([^"]+)"/g))
    assert.ok(messages.has(key), key);
});
test("chess vocabulary, plural forms and saved preferences", () => {
  assert.equal(tr("Blunder", "az"), "Kobud səhv");
  assert.equal(tr("Queen", "tr"), "Vezir");
  assert.equal(
    tr("ThreefoldRepetition", "az"),
    tr("Threefold repetition", "az"),
  );
  assert.equal(moveCount(1), "1 move");
  assert.equal(moveCount(12, "az"), "12 gediş");
  assert.equal(moveCount(5, "tr"), "5 hamle");
  assert.equal(moveCount(21, "ru"), "21 ход");
  assert.equal(moveCount(22, "ru"), "22 хода");
  assert.equal(moveCount(12, "ru"), "12 ходов");
  const defaults = { locale: "en", engine: "19" };
  const good = sanitizePreferences({ locale: "az", engine: "18" }, defaults);
  assert.equal(good.locale, "az");
  assert.equal(good.engine, "18");
  const bad = sanitizePreferences(
    { locale: "constructor", engine: "../foo.js" },
    defaults,
  );
  assert.equal(bad.locale, "en");
  assert.equal(bad.engine, "19");
});
