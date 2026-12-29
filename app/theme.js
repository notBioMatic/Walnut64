// Woodpush appearance selector. No changes to existing game-save schema.
const key = 'woodpush.appearance.v1';
const allowed = new Set(['light', 'dark', 'auto']);
const media = window.matchMedia('(prefers-color-scheme: dark)');
let mode = 'light';
try { const value = localStorage.getItem(key); if (allowed.has(value)) mode = value; } catch {}
const select = document.getElementById('appearance');
function apply() {
  document.documentElement.dataset.theme = mode === 'auto' ? (media.matches ? 'dark' : 'light') : mode;
  if (select) select.value = mode;
}
if (select) select.addEventListener('change', () => {
  if (!allowed.has(select.value)) return;
  mode = select.value;
  try { localStorage.setItem(key, mode); } catch {}
  apply();
});
media.addEventListener?.('change', () => { if (mode === 'auto') apply(); });
apply();
