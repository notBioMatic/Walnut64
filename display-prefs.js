// Woodpush 2.5 display preferences. Safe to load from older save files.
export const DEFAULT_DISPLAY = Object.freeze({mode: 'light', scale: 100, animation: 190, highlight: '#f8c542', arrow: '#714613'});
const hex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
export function sanitizeDisplay(value) {
  const out = {...DEFAULT_DISPLAY};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
  if (['light','dark','auto'].includes(value.mode)) out.mode = value.mode;
  if (Number.isInteger(value.scale) && value.scale >= 80 && value.scale <= 130) out.scale = value.scale;
  if (Number.isInteger(value.animation) && value.animation >= 0 && value.animation <= 600) out.animation = value.animation;
  if (hex(value.highlight)) out.highlight = value.highlight.toLowerCase();
  if (hex(value.arrow)) out.arrow = value.arrow.toLowerCase();
  return out;
}
export function resolveMode(mode, systemDark) { return mode === 'auto' ? (systemDark ? 'dark' : 'light') : mode === 'dark' ? 'dark' : 'light'; }
export function rgba(hexColor, alpha) {
  const n = parseInt((hex(hexColor) ? hexColor : DEFAULT_DISPLAY.highlight).slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
