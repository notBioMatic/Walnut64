export const DEFAULT_DISPLAY = Object.freeze({mode: 'light', scale: 100, animation: 190, highlight: '#f8c542', arrow: '#714613'});
const plain = x => x !== null && typeof x === 'object' && !Array.isArray(x) && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
const color = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
export function sanitizeDisplay(x) {
  const out = {...DEFAULT_DISPLAY};
  if (!plain(x)) return out;
  if (['light','dark','auto'].includes(x.mode)) out.mode = x.mode;
  if (Number.isInteger(x.scale) && x.scale >= 80 && x.scale <= 130) out.scale = x.scale;
  if (Number.isInteger(x.animation) && x.animation >= 0 && x.animation <= 600) out.animation = x.animation;
  if (color(x.highlight)) out.highlight = x.highlight.toLowerCase();
  if (color(x.arrow)) out.arrow = x.arrow.toLowerCase();
  return out;
}
export function resolveMode(mode, dark) { return mode === 'auto' ? (dark ? 'dark' : 'light') : mode === 'dark' ? 'dark' : 'light'; }
export function rgba(hex, alpha) {
  const n = parseInt((color(hex) ? hex : DEFAULT_DISPLAY.highlight).slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
