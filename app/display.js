// Standalone display controller. Kept separate from the chess bundle.
const KEY = 'woodpush.display.v1';
const defaults = {mode:'light',scale:100,animation:190,highlight:'#f8c542',arrow:'#714613'};
const system = matchMedia('(prefers-color-scheme: dark)');
const hex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
function valid(x) {
  const v={...defaults};
  if (!x || typeof x !== 'object' || Array.isArray(x)) return v;
  if (['light','dark','auto'].includes(x.mode)) v.mode=x.mode;
  if (Number.isInteger(x.scale)&&x.scale>=80&&x.scale<=130) v.scale=x.scale;
  if (Number.isInteger(x.animation)&&x.animation>=0&&x.animation<=600) v.animation=x.animation;
  if (hex(x.highlight)) v.highlight=x.highlight;
  if (hex(x.arrow)) v.arrow=x.arrow;
  return v;
}
let state={...defaults};
try {state=valid(JSON.parse(localStorage.getItem(KEY)));} catch {}
function rgba(hex,alpha) {const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${alpha})`;}
function apply() {
  document.documentElement.dataset.theme=state.mode==='auto'?(system.matches?'dark':'light'):state.mode;
  const s=document.documentElement.style;
  s.setProperty('--ui-scale',state.scale/100);
  s.setProperty('--highlight-last',rgba(state.highlight,.38));
  s.setProperty('--highlight-selected',rgba(state.highlight,.69));
  s.setProperty('--arrow-color',state.arrow);
  s.setProperty('--animation-duration',state.animation+'ms');
}
function change(patch) {state=valid({...state,...patch});apply();try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
apply();system.addEventListener?.('change',()=>{if(state.mode==='auto')apply();});
const panel=document.createElement('section');panel.id='displayPanel';panel.hidden=true;panel.setAttribute('aria-label','Appearance settings');
const heading=document.createElement('h2');heading.textContent='Appearance';panel.append(heading);
function row(label,input) {const r=document.createElement('label');r.className='display-setting';const t=document.createElement('span');t.textContent=label;r.append(t,input);panel.append(r);}
const theme=document.createElement('select');for(const [value,label] of [['light','Light'],['dark','Dark'],['auto','Automatic (system)']]){const o=document.createElement('option');o.value=value;o.textContent=label;theme.append(o);}theme.value=state.mode;theme.onchange=()=>change({mode:theme.value});row('Theme',theme);
function slider(label,key,min,max,step,unit){const wrap=document.createElement('span'),input=document.createElement('input'),output=document.createElement('output');input.type='range';input.min=min;input.max=max;input.step=step;input.value=state[key];output.textContent=input.value+unit;input.oninput=()=>{output.textContent=input.value+unit;change({[key]:Number(input.value)});};wrap.append(input,output);row(label,wrap);}
slider('UI scale','scale',80,130,5,'%');slider('Animation','animation',0,600,10,' ms');
for(const [label,key] of [['Highlight','highlight'],['Arrow','arrow']]){const input=document.createElement('input');input.type='color';input.value=state[key];input.oninput=()=>change({[key]:input.value});row(label,input);}
const full=document.createElement('button');full.type='button';full.textContent='Fullscreen (F11)';async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}}full.onclick=fullscreen;panel.append(full);
const close=document.createElement('button');close.type='button';close.textContent='Close';close.onclick=()=>panel.hidden=true;panel.append(close);document.body.append(panel);
const trigger=document.createElement('button');trigger.type='button';trigger.id='displayToggle';trigger.textContent='Appearance';trigger.onclick=()=>panel.hidden=!panel.hidden;document.querySelector('nav')?.insertBefore(trigger,document.querySelector('#settings'));
document.addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();fullscreen();}else if(e.key==='Escape')panel.hidden=true;});
