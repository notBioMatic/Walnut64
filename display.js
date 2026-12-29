import {DEFAULT_DISPLAY,sanitizeDisplay,resolveMode,rgba} from './display-prefs.js';
const KEY='woodpush.display.v1';
const system=window.matchMedia('(prefers-color-scheme: dark)');
let settings={...DEFAULT_DISPLAY};
try {settings=sanitizeDisplay(JSON.parse(localStorage.getItem(KEY)));}catch{}
const root=document.documentElement;
function apply(){
 root.dataset.theme=resolveMode(settings.mode,system.matches);
 root.style.setProperty('--ui-scale',settings.scale/100);
 root.style.setProperty('--highlight-last',rgba(settings.highlight,.38));
 root.style.setProperty('--highlight-selected',rgba(settings.highlight,.69));
 root.style.setProperty('--arrow-color',settings.arrow);
 root.style.setProperty('--animation-duration',settings.animation+'ms');
}
function change(patch){settings=sanitizeDisplay({...settings,...patch});apply();try{localStorage.setItem(KEY,JSON.stringify(settings));}catch{}}
apply();system.addEventListener('change',()=>{if(settings.mode==='auto')apply();});
const panel=document.createElement('section');panel.id='displayPanel';panel.hidden=true;panel.setAttribute('aria-label','Display preferences');
const title=document.createElement('h2');title.textContent='Display';panel.append(title);
function control(label,input){const row=document.createElement('label');row.className='display-setting';const span=document.createElement('span');span.textContent=label;row.append(span,input);panel.append(row);}
const theme=document.createElement('select');for(const [value,text] of [['light','Light'],['dark','Dark'],['auto','Automatic (system)']]){const o=document.createElement('option');o.value=value;o.textContent=text;theme.append(o);}theme.value=settings.mode;theme.addEventListener('change',()=>change({mode:theme.value}));control('Theme',theme);
function range(name,key,min,max,step,suffix){const input=document.createElement('input');input.type='range';input.min=min;input.max=max;input.step=step;input.value=settings[key];const value=document.createElement('output');value.textContent=input.value+suffix;input.addEventListener('input',()=>{value.textContent=input.value+suffix;change({[key]:Number(input.value)});});const wrap=document.createElement('span');wrap.append(input,value);control(name,wrap);}
range('UI scale','scale',80,130,5,'%');range('Animation duration','animation',0,600,10,' ms');
for(const [label,key] of [['Highlight','highlight'],['Arrow','arrow']]){const input=document.createElement('input');input.type='color';input.value=settings[key];input.addEventListener('input',()=>change({[key]:input.value}));control(label,input);}
const close=document.createElement('button');close.type='button';close.textContent='Close';close.addEventListener('click',()=>panel.hidden=true);panel.append(close);document.body.append(panel);
const trigger=document.createElement('button');trigger.id='displayToggle';trigger.type='button';trigger.textContent='Appearance';trigger.title='Display settings';trigger.addEventListener('click',()=>{panel.hidden=!panel.hidden;});document.querySelector('nav')?.insertBefore(trigger,document.querySelector('#settings'));
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}}
document.addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();fullscreen();}if(e.key==='Escape')panel.hidden=true;});
