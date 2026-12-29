import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_DISPLAY,sanitizeDisplay,resolveMode,rgba} from './display-prefs.js';
test('legacy saves retain light defaults',()=>assert.deepEqual(sanitizeDisplay(undefined),DEFAULT_DISPLAY));
test('validates preferences and rejects prototype pollution',()=>{
 const p=sanitizeDisplay(JSON.parse('{"__proto__":{"polluted":true},"mode":"dark","scale":115,"animation":0,"highlight":"#AABBCC","arrow":"red"}'));
 assert.equal(p.mode,'dark'); assert.equal(p.scale,115); assert.equal(p.animation,0); assert.equal(p.highlight,'#aabbcc'); assert.equal(p.arrow,DEFAULT_DISPLAY.arrow); assert.equal({}.polluted,undefined);
 assert.equal(sanitizeDisplay({scale:900,animation:-1}).scale,100);
});
test('system theme resolution',()=>{assert.equal(resolveMode('auto',true),'dark');assert.equal(resolveMode('auto',false),'light');});
test('colour conversion',()=>assert.equal(rgba('#f8c542',.38),'rgba(248, 197, 66, 0.38)'));
