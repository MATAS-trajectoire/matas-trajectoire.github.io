export const element=(tag,value,cls)=>{
 const el=document.createElement(tag);
 if(value!==undefined){
  if(['p','li','summary','button'].includes(tag))mathText(el,value);
  else el.textContent=value;
 }
 if(cls)el.className=cls;
 return el;
};
export const action=(value,fn,cls='')=>{
 const b=element('button',value,cls);b.type='button';b.onclick=fn;return b;
};
export const link=(value,href)=>{
 const a=element('a',value);a.href=href;return a;
};
export const row=(...items)=>{const box=element('div',undefined,'row');box.append(...items);return box;};
export function graph(view,description){
 const svg=draw('svg',{viewBox:view,role:'img','aria-label':description});
 return svg;
}
export function draw(tag,attrs,label){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
 if(label!==undefined)e.textContent=label;
 return e;
}
export function slider(label,min,max,value,onchange){
 const l=element('label',label+' '),out=element('output',String(value)),input=element('input');
 input.type='range';input.min=min;input.max=max;input.value=value;input.setAttribute('aria-label',label);
 input.oninput=()=>{out.value=input.value;onchange(Number(input.value));};
 l.append(out,input);return l;
}

/* Presentation only: keep original strings for answers and storage. */
export function mathText(el,value){
 const source=String(value);
 const pattern=/(?<![\p{L}\d/])((?:[−-]?\d+|…|[a-z]|\([a-z] [+-] [a-z]\)))\/(\d+|[a-z])(?![\p{L}\d/])/gu;
 let end=0;
 el.replaceChildren();
 for(const match of source.matchAll(pattern)){
  const [raw,n,d]=match;
  if(!/\d|…/.test(raw)&&!['a/b','c/b','(a + c)/b'].includes(raw))continue;
  el.append(document.createTextNode(source.slice(end,match.index)));
  const fraction=document.createElement('span');
  fraction.style.cssText='display:inline-flex;flex-direction:column;align-items:stretch;vertical-align:middle;text-align:center;line-height:1.15;margin:0 .12em;white-space:nowrap;';
  const top=document.createElement('span'),bottom=document.createElement('span');
  top.style.cssText='border-bottom:1px solid currentColor;padding:0 .16em .08em;';
  bottom.style.cssText='padding:.08em .16em 0;';
  top.textContent=n;bottom.textContent=d;
  fraction.setAttribute('role','math');fraction.setAttribute('aria-label',raw);
  fraction.append(top,bottom);el.append(fraction);end=match.index+raw.length;
 }
 el.append(document.createTextNode(source.slice(end)));
 return el;
}
