// Standalone display controller. Integrate into game.js Settings and save flow.
import {DEFAULT_DISPLAY, sanitizeDisplay, resolveMode, rgba} from './display-prefs.js';
let current = {...DEFAULT_DISPLAY};
let media;
let onChange;
export function applyDisplay(value) {
  current = sanitizeDisplay(value);
  const root = document.documentElement;
  root.dataset.theme = resolveMode(current.mode, !!media?.matches);
  root.style.setProperty('--ui', String(current.scale / 100));
  root.style.setProperty('--hl-last', rgba(current.highlight, 0.38));
  root.style.setProperty('--hl-select', rgba(current.highlight, 0.69));
  root.style.setProperty('--arrow', current.arrow);
  root.style.setProperty('--move-duration', `${current.animation}ms`);
  onChange?.({...current});
  return {...current};
}
export function initDisplay(value, changed) {
  onChange = changed;
  media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : undefined;
  media?.addEventListener?.('change', () => { if (current.mode === 'auto') applyDisplay(current); });
  return applyDisplay(value);
}
export function getDisplay() { return {...current}; }
export async function toggleFullscreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (document.documentElement.requestFullscreen) return document.documentElement.requestFullscreen();
}
export function bindFullscreen() {
  document.addEventListener('keydown', event => {
    if (event.key !== 'F11') return;
    event.preventDefault();
    toggleFullscreen().catch(() => {});
  });
}
