const numerical=/^(-?\d+|…)\/(\d+|…)$/;
export const math=(text,esc)=>String(text??'').split(/([−-]?\d+\/\d+|…\/\d+|\d+\/…)/g).map(part=>{
 const m=part.replace(/^−/,'-').match(numerical);
 return m?'<span class="fraction" aria-label="'+esc(m[1]+' sur '+m[2])+'"><span>'+esc(m[1].replace(/^-/,'−'))+'</span><span>'+esc(m[2])+'</span></span>':esc(part);
}).join('');
