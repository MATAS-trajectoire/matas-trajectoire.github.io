export const element=(tag,value,cls)=>{
 const el=document.createElement(tag);
 if(value!==undefined)el.textContent=value;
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
