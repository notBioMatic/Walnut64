// Walnut64 display controller. Desktop preferences also travel with the local save.
(() => {
  const THEME_KEY = 'walnut64.appearance.v1';
  const DISPLAY_KEY = 'walnut64.display.v1';
  const MODES = new Set(['light', 'dark', 'auto']);
  const DEFAULTS = Object.freeze({ mode: 'light', scale: 100, animation: 190, highlight: '#f8c542', arrow: '#714613' });
  const isColor = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };

  let display = { ...DEFAULTS };
  try {
    const saved = JSON.parse(read(DISPLAY_KEY) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      if (MODES.has(saved.mode)) display.mode = saved.mode;
      if (Number.isInteger(saved.scale) && saved.scale >= 80 && saved.scale <= 130) display.scale = saved.scale;
      if (Number.isInteger(saved.animation) && saved.animation >= 0 && saved.animation <= 600) display.animation = saved.animation;
      if (isColor(saved.highlight)) display.highlight = saved.highlight.toLowerCase();
      if (isColor(saved.arrow)) display.arrow = saved.arrow.toLowerCase();
    }
  } catch {}
  const savedMode = read(THEME_KEY);
  if (MODES.has(savedMode)) display.mode = savedMode;

  const toggle = document.getElementById('appearance');
  const follow = document.getElementById('followSystem');
  const contrast = window.matchMedia('(forced-colors: active)');
  const translate = key => window.walnut64Translate?.(key) ?? key;
  let frameState;
  function syncMode() {
    const dark = root.dataset.theme === 'dark';
    toggle.title = translate(dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('aria-label', toggle.title);
    follow.checked = display.mode === 'auto';
    const state = [dark, contrast.matches].join('/');
    if (state !== frameState && typeof window.walnut64Frame === 'function') {
      frameState = state;
      Promise.resolve(window.walnut64Frame(dark, contrast.matches)).catch(() => { frameState = undefined; });
    }
  }
  const button = document.getElementById('displayBtn');
  const dialog = document.getElementById('displayDialog');
  const scale = document.getElementById('uiScale');
  const scaleValue = document.getElementById('uiScaleValue');
  const animation = document.getElementById('animationDuration');
  const animationValue = document.getElementById('animationDurationValue');
  const highlight = document.getElementById('hlColor');
  const arrow = document.getElementById('arrowColor');
  const fullscreen = document.getElementById('fullscreenBtn');
  const reset = document.getElementById('displayReset');
  const close = document.getElementById('displayClose');

  const rgba = (hex, alpha) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  };
  function apply() {
    root.dataset.theme = display.mode === 'auto' ? (media.matches ? 'dark' : 'light') : display.mode;
    root.style.setProperty('--ui', String(display.scale / 100));
    root.style.setProperty('--hl-last', rgba(display.highlight, 0.38));
    root.style.setProperty('--hl-select', rgba(display.highlight, 0.69));
    root.style.setProperty('--arrow', display.arrow);
    root.style.setProperty('--move-duration', `${display.animation}ms`);
    syncMode();
    if (scale) scale.value = String(display.scale);
    if (scaleValue) scaleValue.textContent = `${display.scale}%`;
    if (animation) animation.value = String(display.animation);
    if (animationValue) animationValue.textContent = `${display.animation} ms`;
    for (const slider of [animation, scale]) {
      if (slider) slider.style.setProperty('--fill', (slider.value - slider.min) * 100 / (slider.max - slider.min) + '%');
    }
    if (highlight) highlight.value = display.highlight;
    if (arrow) arrow.value = display.arrow;
    document.dispatchEvent(new CustomEvent('walnut64:displaychange', { detail: { ...display } }));
  }
  function save() {
    write(THEME_KEY, display.mode);
    write(DISPLAY_KEY, JSON.stringify(display));
    apply();
  }
  let nativeFull = false;
  document.addEventListener('walnut64:restore', event => {
    display = { ...event.detail };
    apply();
  });
  async function toggleFullscreen() {
    try {
      if (typeof window.walnut64Fullscreen === 'function') {
        nativeFull = await window.walnut64Fullscreen(!nativeFull);
        syncFullscreenLabel();
      } else if (document.fullscreenElement) await document.exitFullscreen();
      else await root.requestFullscreen?.();
    } catch {}
  }
  function syncFullscreenLabel() {
    if (fullscreen) fullscreen.textContent = translate((nativeFull || document.fullscreenElement) ? 'Exit fullscreen (F11)' : 'Fullscreen (F11)');
  }

  document.addEventListener('walnut64:language', () => { syncMode(); syncFullscreenLabel(); });
  contrast.addEventListener?.('change', syncMode);
  toggle.addEventListener('click', () => {
    display.mode = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save();
  });
  follow.addEventListener('change', () => {
    display.mode = follow.checked ? 'auto' : root.dataset.theme;
    save();
  });
  scale?.addEventListener('input', () => {
    const value = Number(scale.value);
    if (Number.isInteger(value) && value >= 80 && value <= 130) { display.scale = value; save(); }
  });
  animation?.addEventListener('input', () => {
    const value = Number(animation.value);
    if (Number.isInteger(value) && value >= 0 && value <= 600) { display.animation = value; save(); }
  });
  highlight?.addEventListener('input', () => { if (isColor(highlight.value)) { display.highlight = highlight.value.toLowerCase(); save(); } });
  arrow?.addEventListener('input', () => { if (isColor(arrow.value)) { display.arrow = arrow.value.toLowerCase(); save(); } });
  reset?.addEventListener('click', () => {
    display.highlight = DEFAULTS.highlight;
    display.arrow = DEFAULTS.arrow;
    save();
  });
  button?.addEventListener('click', () => { if (dialog && !dialog.open) dialog.showModal(); });
  close?.addEventListener('click', () => dialog?.close());
  fullscreen?.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreenLabel);
  document.addEventListener('keydown', event => {
    if (event.repeat || event.key !== 'F11' || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    toggleFullscreen();
  });
  media.addEventListener?.('change', () => { if (display.mode === 'auto') apply(); });
  apply();
  syncFullscreenLabel();
})();
