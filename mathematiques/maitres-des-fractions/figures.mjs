const drawAttrs=(interactive,id,active,kind)=>interactive?
 ' data-action="'+kind+'" data-value="'+id+'" tabindex="0" role="button" aria-label="'+(kind==='plot'?'Graduation ':'Part ')+(id+(kind==='plot'?0:1))+'" aria-pressed="'+active+'"' :'';
const selected=(paint,i,n)=>paint?paint.includes(i):i<n;
const svg=(w,h,body,label,interactive)=>'<svg class="figure" viewBox="0 0 '+w+' '+h+'" '+(interactive?'role="group"':'role="img"')+' aria-label="'+label+'">'+body+'</svg>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1" class="part '+(fill?'filled':'')+'"/>';
function disk(d,i,fill){
 const angle=x=>(x/d-.25)*2*Math.PI;
 const point=x=>[60+52*Math.cos(angle(x)),60+52*Math.sin(angle(x))].join(',');
 if(d===1)return '<circle cx="60" cy="60" r="52" class="part '+(fill?'filled':'')+'"/>';
 return '<path class="part '+(fill?'filled':'')+'" d="M60,60 L'+point(i)+' A52,52 0 0,1 '+point(i+1)+' Z"/>';
}
export function figure(spec,{paint,interactive=false,point}={}){
 const clamp=(x,lo,hi,fallback)=>Number.isInteger(x)?Math.min(hi,Math.max(lo,x)):fallback;
 const {type}=spec,d=clamp(spec.d,1,60,1),n=clamp(spec.n,-180,180,0);
 const units=clamp(spec.units,1,4,1),min=clamp(spec.min,-3,0,0);
 if(type==='droite'){
  const cap=units,span=(cap-min)*d;
  const x=i=>18+i*356/span;
  let body='<path d="M18,41 H374" class="axis"/>';
  for(let i=0;i<=span;i++){
   const value=min*d+i,major=value%d===0,marked=point===undefined?value===n:point===value;
   body+='<g'+drawAttrs(interactive,value,marked,'plot')+'><path class="axis" d="M'+x(i)+',32 V50"/>'+
    '<circle cx="'+x(i)+'" cy="41" r="'+(marked?6:4)+'" class="'+(marked?'point':'tick')+'"/>'+
    (interactive?'<rect x="'+(x(i)-Math.min(18,178/span))+'" y="9" width="'+Math.min(36,356/span)+'" height="61" class="target"/>':'')+
    (major?'<text text-anchor="middle" x="'+x(i)+'" y="72">'+value/d+'</text>':'')+'</g>';
  }
  return svg(392,78,body,'Droite graduée de '+min+' à '+cap,interactive);
 }
 let body='';
 for(let u=0;u<units;u++){
  const width=type==='disque'?120:210,height=type==='disque'?120:type==='bande'?36:type==='rectangle'?74:96;
  const cols=type==='quadrillage'||type==='collection'?Array.from({length:d},(_,i)=>i+1).find(k=>k>=Math.sqrt(d)&&d%k===0):d;
  const rows=d/cols,w=(width-12)/cols,h=(height-12)/rows;
  let parts='';
  for(let i=0;i<d;i++){
   const j=u*d+i,on=selected(paint,j,n),cx=6+(i%cols)*w,cy=6+Math.floor(i/cols)*h;
   const piece=type==='disque'?disk(d,i,on):type==='collection'?
    '<rect class="target" x="'+cx+'" y="'+cy+'" width="'+w+'" height="'+h+'"/><circle cx="'+(cx+w/2)+'" cy="'+(cy+h/2)+'" r="'+Math.min(w,h)*.33+'" class="part '+(on?'filled':'')+'"/>':rect(cx,cy,w,h,on);
   parts+='<g'+drawAttrs(interactive,j,on,'paint')+'>'+piece+'</g>';
  }
  body+=svg(width,height,parts,'Unité '+(u+1)+' · '+d+' parts'+(interactive?' à colorier':''),interactive);
 }
 return '<div class="figures '+(type==='disque'?'disks':'')+'">'+body+'</div>';
}
export const band=(n,d)=>figure({type:'bande',n,d,units:Math.max(1,Math.ceil(n/d))});
export function productGrid(){
 let body='';
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  const cls=r<2&&c<3?'both':r<2?'rows':c<3?'columns':'';
  body+='<rect class="part '+cls+'" x="'+(10+c*39)+'" y="'+(10+r*30)+'" width="39" height="30"/>';
 }
 return svg(176,110,body,'Quadrillage de 3 lignes et 4 colonnes. Deux lignes et trois colonnes se croisent en six cases.',false);
}
