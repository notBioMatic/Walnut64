import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../app/theme.css', import.meta.url), 'utf8');
const js = readFileSync(new URL('../app/theme.js', import.meta.url), 'utf8');
const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
test('appearance button is connected without inline script', () => {
  assert.match(html, /id="appearance"/);
  assert.match(html, /src="theme.js"/);
  assert.match(html, /Walnut64/);
  assert.doesNotMatch(html, /<script>(?!<\/script>)/);
});
test('theme stylesheet retains board ownership and supports dark mode', () => {
  assert.match(css, /data-theme='dark'/);
  assert.doesNotMatch(css, /cg-board\s*\{/);
});
test('theme controller uses the same data attribute and variables as CSS', () => {
  assert.match(js, /dataset\.theme\s*=/);
  for (const v of ['--hl-last', '--hl-select', '--arrow']) {
    assert.ok(css.includes(v), `css uses ${v}`);
    assert.ok(js.includes(v), `js sets ${v}`);
  }
});
test('every element the display controller looks up exists in the page', () => {
  const ids = [...js.matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]);
  assert.ok(ids.length >= 8);
  for (const id of ids) assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
});
test('game dialog stays the first dialog so existing game code is unaffected', () => {
  assert.ok(html.indexOf('id="dialog"') < html.indexOf('id="displayDialog"'));
});
test('display controls are buttons that never submit forms', () => {
  for (const id of ['displayBtn', 'fullscreenBtn', 'displayReset', 'displayClose'])
    assert.match(html, new RegExp(`id="${id}" type="button"`));
});
test('scale and animation settings are applied and bounded', () => {
  for (const id of ['uiScale', 'uiScaleValue', 'animationDuration', 'animationDurationValue']) {
    assert.match(html, new RegExp(`id="${id}"`));
    assert.ok(js.includes(`getElementById('${id}')`));
  }
  assert.match(js, /walnut64:displaychange/);
  assert.match(game, /walnut64:displaychange/);
  assert.match(game, /cg\.set\(\{ animation: \{ duration \} \}\)/);
});

test('theme button, system preference and frame share the resolved theme', () => {
  assert.match(html, /<button id="appearance"/);
  assert.match(html, /data-i="Moon"/);
  assert.match(html, /data-i="Sun"/);
  assert.match(html, /id="followSystem"/);
  assert.doesNotMatch(html, /<footer/);
  assert.match(js, /walnut64Frame\(dark, contrast.matches\)/);
  assert.match(game, /© Roman Vahabov/);
});
