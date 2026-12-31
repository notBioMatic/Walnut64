import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_DISPLAY, sanitizeDisplay, resolveMode, rgba} from '../src/display-prefs.js';

test('legacy saves default to light mode', () => assert.deepEqual(sanitizeDisplay(undefined), {...DEFAULT_DISPLAY}));
test('strict validation rejects malformed values', () => {
  const x = sanitizeDisplay(JSON.parse('{"__proto__":{"polluted":true},"mode":"dark","scale":115,"animation":0,"highlight":"#AABBCC","arrow":"red"}'));
  assert.equal(x.mode, 'dark');
  assert.equal(x.scale, 115);
  assert.equal(x.animation, 0);
  assert.equal(x.highlight, '#aabbcc');
  assert.equal(x.arrow, DEFAULT_DISPLAY.arrow);
  assert.equal({}.polluted, undefined);
  assert.equal(sanitizeDisplay({scale: 999}).scale, 100);
  assert.equal(sanitizeDisplay({animation: -1}).animation, 190);
});
test('automatic mode follows OS', () => {
  assert.equal(resolveMode('auto', true), 'dark');
  assert.equal(resolveMode('auto', false), 'light');
});
test('color overlay', () => assert.equal(rgba('#f8c542', .38), 'rgba(248, 197, 66, 0.38)'));
