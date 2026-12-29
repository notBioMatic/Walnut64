import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
test('appearance selector is connected without inline script', () => {
  const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  assert.match(html, /id="appearance"/);
  assert.match(html, /src="theme.js"/);
  assert.match(html, /Woodpush/);
});
test('theme stylesheet retains board ownership and supports dark mode', () => {
  const css = readFileSync(new URL('./theme.css', import.meta.url), 'utf8');
  assert.match(css, /data-theme='dark'/);
  assert.doesNotMatch(css, /cg-board\s*\{/);
});
test('theme controller uses the same data attribute as CSS', () => {
  const js = readFileSync(new URL('./theme.js', import.meta.url), 'utf8');
  assert.match(js, /dataset\.theme\s*=/);
});
