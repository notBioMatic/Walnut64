import {DEFAULT_DISPLAY, sanitizeDisplay, resolveMode, rgba} from './display-prefs.js';
let current = {...DEFAULT_DISPLAY};
let onApply = () => {};
const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
export function applyDisplay(value) {
  current = sanitizeDisplay(value);
  const root = document.documentElement;
  root.dataset.theme = resolveMode(current.mode, !!media?.matches);
  root.style.setProperty('--ui-scale', current.scale / 100);
  root.style.setProperty('--highlight-last', rgba(current.highlight, .38));
  root.style.setProperty('--highlight-selected', rgba(current.highlight, .69));
  root.style.setProperty('--arrow-color', current.arrow);
  onApply(current);
  return {...current};
}
export function initDisplay(value, hook) {
  onApply = hook || (() => {});
  media?.addEventListener?.('change', () => {if(current.mode === 'auto') applyDisplay(current);});
  return applyDisplay(value);
}
export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { /* WebView2 may not permit DOM fullscreen. */ }
}
export function installFullscreenShortcut() {
  document.addEventListener('keydown', e => {
    if(e.key !== 'F11' || ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) return;
    e.preventDefault();
    toggleFullscreen();
  });
}
export function renderDisplaySettings(root, onChange) {
  const update = patch => onChange(applyDisplay({...current,...patch}));
  const add = (label, input) => {
    const row = document.createElement('label'); row.className = 'display-setting';
    const title = document.createElement('span'); title.textContent = label;
    row.append(title,input); root.append(row);
  };
  root.replaceChildren();
  const mode = document.createElement('select');
  for(const [value,label] of [['light','Light'],['dark','Dark'],['auto','Automatic (system)']]) {
    const option = document.createElement('option'); option.value = value; option.textContent = label; mode.append(option);
  }
  mode.value = current.mode; mode.addEventListener('change',()=>update({mode:mode.value})); add('Appearance',mode);
  for(const [key,label,min,max,step] of [['scale','UI scale',80,130,5],['animation','Animation (ms)',0,600,10]]) {
    const input = document.createElement('input'); input.type = 'range'; input.min = min; input.max = max; input.step = step; input.value = current[key];
    const output = document.createElement('output'); output.textContent = input.value;
    input.addEventListener('input',()=>output.textContent=input.value);
    input.addEventListener('change',()=>update({[key]:Number(input.value)}));
    const group = document.createElement('span'); group.append(input,output); add(label,group);
  }
  for(const [key,label] of [['highlight','Move highlight'],['arrow','Arrow colour']]) {
    const input = document.createElement('input'); input.type='color'; input.value=current[key];
    input.addEventListener('change',()=>update({[key]:input.value})); add(label,input);
  }
  const fullscreen = document.createElement('button'); fullscreen.type='button'; fullscreen.textContent='Fullscreen (F11)'; fullscreen.addEventListener('click',toggleFullscreen); root.append(fullscreen);
}
