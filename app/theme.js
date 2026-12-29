// Woodpush 2.5 display controller. Stores only UI preferences; game saves are untouched.
(() => {
  const THEME_KEY = 'woodpush.appearance.v1';
  const DISPLAY_KEY = 'woodpush.display.v1';
  const MODES = new Set(['light', 'dark', 'auto']);
  const DEFAULTS = Object.freeze({ highlight: '#f8c542', arrow: '#714613' });
  const isColor = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  let mode = MODES.has(read(THEME_KEY)) ? read(THEME_KEY) : 'light';
  let display = { ...DEFAULTS };
  try {
    const saved = JSON.parse(read(DISPLAY_KEY) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      if (isColor(saved.highlight)) display.highlight = saved.highlight.toLowerCase();
      if (isColor(saved.arrow)) display.arrow = saved.arrow.toLowerCase();
    }
  } catch {}

  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  };
  const select = document.getElementById('appearance');
  const button = document.getElementById('displayBtn');
  const dialog = document.getElementById('displayDialog');
  const highlight = document.getElementById('hlColor');
  const arrow = document.getElementById('arrowColor');
  const fullscreen = document.getElementById('fullscreenBtn');
  const reset = document.getElementById('displayReset');
  const close = document.getElementById('displayClose');

  function apply() {
    root.dataset.theme = mode === 'auto' ? (media.matches ? 'dark' : 'light') : mode;
    root.style.setProperty('--hl-last', rgba(display.highlight, 0.38));
    root.style.setProperty('--hl-select', rgba(display.highlight, 0.69));
    root.style.setProperty('--arrow', display.arrow);
    if (select) select.value = mode;
    if (highlight) highlight.value = display.highlight;
    if (arrow) arrow.value = display.arrow;
  }
  function save() { write(DISPLAY_KEY, JSON.stringify(display)); apply(); }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen?.();
    } catch {}
  }
  function syncFullscreenLabel() {
    if (fullscreen) fullscreen.textContent = document.fullscreenElement ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)';
  }

  select?.addEventListener('change', () => {
    if (!MODES.has(select.value)) return;
    mode = select.value;
    write(THEME_KEY, mode);
    apply();
  });
  highlight?.addEventListener('input', () => { if (isColor(highlight.value)) { display.highlight = highlight.value.toLowerCase(); save(); } });
  arrow?.addEventListener('input', () => { if (isColor(arrow.value)) { display.arrow = arrow.value.toLowerCase(); save(); } });
  reset?.addEventListener('click', () => { display = { ...DEFAULTS }; save(); });
  button?.addEventListener('click', () => { if (dialog && !dialog.open) dialog.showModal(); });
  close?.addEventListener('click', () => dialog?.close());
  fullscreen?.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreenLabel);
  document.addEventListener('keydown', e => {
    if (e.key !== 'F11' || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    toggleFullscreen();
  });
  media.addEventListener?.('change', () => { if (mode === 'auto') apply(); });
  apply();
  syncFullscreenLabel();
})();
