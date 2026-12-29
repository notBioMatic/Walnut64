import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_DISPLAY, sanitizeDisplay, resolveMode, rgba} from './display-prefs.js';
test('legacy saves retain classic appearance', () => assert.deepEqual(sanitizeDisplay(undefined), {...DEFAULT_DISPLAY}));
test('valid values and invalid inputs', () => {
 const d = sanitizeDisplay(JSON.parse('{"__proto__":{"polluted":true},"mode":"dark","scale":115,"animation":0,"highlight":"#AABBCC","arrow":"red"}'));
 assert.equal(d.mode,'dark'); assert.equal(d.scale,115); assert.equal(d.animation,0); assert.equal(d.highlight,'#aabbcc'); assert.equal(d.arrow,DEFAULT_DISPLAY.arrow);
 assert.equal({}.polluted,undefined); assert.equal(sanitizeDisplay({scale:900}).scale,100);
});
test('system theme', () => { assert.equal(resolveMode('auto',true),'dark'); assert.equal(resolveMode('auto',false),'light'); });
test('highlight alpha', () => assert.equal(rgba('#f8c542',0.38),'rgba(248, 197, 66, 0.38)'));
