export const DEFAULT_DISPLAY = Object.freeze({mode:'light',scale:100,animation:190,highlight:'#f8c542',arrow:'#714613'});
const hex = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
export function sanitizeDisplay(value) {
 const d={...DEFAULT_DISPLAY};
 if (!value || typeof value!=='object' || Array.isArray(value)) return d;
 if (['light','dark','auto'].includes(value.mode)) d.mode=value.mode;
 if (Number.isInteger(value.scale)&&value.scale>=80&&value.scale<=130) d.scale=value.scale;
 if (Number.isInteger(value.animation)&&value.animation>=0&&value.animation<=600) d.animation=value.animation;
 if(hex(value.highlight)) d.highlight=value.highlight.toLowerCase();
 if(hex(value.arrow)) d.arrow=value.arrow.toLowerCase();
 return d;
}
export const resolveMode=(mode,dark)=>mode==='auto'?(dark?'dark':'light'):mode==='dark'?'dark':'light';
export function rgba(hexColor,alpha){const n=parseInt(hexColor.slice(1),16);return `rgba(${n>>16&255}, ${n>>8&255}, ${n&255}, ${alpha})`;}
