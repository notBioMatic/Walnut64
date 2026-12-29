import test from 'node:test';import assert from 'node:assert/strict';import {DEFAULT_DISPLAY,sanitizeDisplay,resolveMode,rgba} from './display-prefs.js';
test('legacy settings default to light',()=>assert.deepEqual(sanitizeDisplay(null),DEFAULT_DISPLAY));
test('invalid values rejected',()=>{const d=sanitizeDisplay(JSON.parse('{"__proto__":{"polluted":true},"scale":900,"mode":"auto","animation":-1}'));assert.equal(d.scale,100);assert.equal(d.animation,190);assert.equal(d.mode,'auto');assert.equal({}.polluted,undefined);});
test('system theme',()=>{assert.equal(resolveMode('auto',true),'dark');assert.equal(resolveMode('auto',false),'light');});
test('colour conversion',()=>assert.equal(rgba('#f8c542',.38),'rgba(248, 197, 66, 0.38)'));
