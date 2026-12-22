import {mesureId,measureFigure} from './mesure-fiches.mjs';
import {discovery} from '../maitres-des-mesures/table.mjs';
import {reference} from '../maitres-des-mesures/content.mjs';
import {element,action,row,slider,draw,graph,mathText} from './ui.mjs';
import {sum,minus,outsideSquare} from './maths.mjs';
const line=(x1,y1,x2,y2,color='#142c46')=>draw('line',{x1,y1,x2,y2,stroke:color,'stroke-width':2});
const text=(x,y,value)=>draw('text',{x,y,'text-anchor':'middle',fill:'#142c46','font-size':13},value);
const pretty=x=>Number(x.toFixed(2)).toLocaleString('fr-CH');
const chf=x=>pretty(x)+' CHF';
export function numberLine(a,b,steps=3){
 const low=Math.min(-5,a-2,a+b-2),high=Math.max(5,a+2,a+b+2);
 const x=v=>20+(v-low)*560/(high-low);
 const svg=graph('0 0 600 110','Droite graduée, départ '+a+(steps>=3?', arrivée '+(a+b):''));
 svg.append(line(20,59,583,59),draw('path',{d:'M 583 59 l -8 -5 v 10 z',fill:'#142c46'}));
 for(let k=low;k<=high;k++){
  svg.append(line(x(k),55,x(k),63));
  if((high-low<=20||k%2===0))svg.append(text(x(k),84,minus(k)));
 }
 if(steps>=1)svg.append(draw('circle',{cx:x(a),cy:59,r:6,fill:'#142c46'}));
 if(steps>=2&&b){
  const start=x(a),end=x(a+b),dir=Math.sign(b);
  svg.append(line(start,32,end,32,'#087e79'),draw('path',{d:`M ${end} 32 l ${-dir*9} -5 v 10 z`,fill:'#087e79'}));
 }
 if(steps>=3)svg.append(draw('circle',{cx:x(a+b),cy:59,r:7,fill:'#087e79',stroke:'#142c46'}));
 return svg;
}
function band(n,d,units,title){
 const svg=graph('0 0 560 46',title);
 const unit=530/units,part=unit/d;
 for(let group=0;group<units;group++){
  const x=15+group*unit;
  svg.append(draw('rect',{x,y:8,width:unit,height:31,fill:'#fff'}));
  for(let i=0;i<d;i++)svg.append(draw('rect',{x:x+part*i,y:8,width:part,height:31,
   fill:group*d+i<n?'#8bd6ce':'white',stroke:'#7790a3','stroke-width':.65}));
  svg.append(draw('rect',{x,y:8,width:unit,height:31,fill:'none',stroke:'#142c46','stroke-width':2}));
 }
 return svg;
}
function grouping(count,apples,pears){
 const svg=graph('0 0 540 100','Rectangle de '+count+' rangées. '+apples+' pommes et '+pears+' poires par rangée.');
 for(let row=0;row<count;row++){
  for(let col=0;col<apples+pears;col++){
   svg.append(draw('rect',{x:10+col*520/(apples+pears),y:5+row*88/count,width:520/(apples+pears),height:88/count,
    fill:col<apples?'#90d8cc':'#ffd36b',stroke:'white'}));
  }
 }
 return svg;
}
function pricePlot(k,fee,quantity){
 const svg=graph('0 0 560 220','Graphique du prix, axe quantité, axe CHF');
 const x=q=>48+q*500/10,y=v=>180-v*155/(10*k+fee);
 svg.append(line(48,180,552,180),line(48,20,48,180),text(17,22,'CHF'),text(505,211,'Articles'));
 for(let n=0;n<=10;n+=2)svg.append(text(x(n),198,n));
 for(let n=0;n<=4;n++){
  const v=Math.round((10*k+fee)*n/4);
  svg.append(text(29,y(v)+4,v),line(48,y(v),548,y(v),'#d7e7e8'));
 }
 svg.append(line(x(0),y(fee),x(10),y(10*k+fee),'#087e79'));
 for(let q=0;q<=10;q++)svg.append(draw('circle',{cx:x(q),cy:y(q*k+fee),r:q===quantity?7:3,fill:q===quantity?'#9c520c':'#087e79'}));
 return svg;
}
export function triangle(a,b){
 const A=[0,0],B=[a,0],C=[0,-b],polys=[outsideSquare(A,B,C),outsideSquare(A,C,B),outsideSquare(B,C,A)];
 const pts=polys.flat(), xMin=Math.min(...pts.map(x=>x[0]))-2,xMax=Math.max(...pts.map(x=>x[0]))+2;
 const yMin=Math.min(...pts.map(x=>x[1]))-2,yMax=Math.max(...pts.map(x=>x[1]))+2;
 const w=xMax-xMin,h=yMax-yMin,svg=graph(`${xMin} ${yMin} ${w} ${h}`,'Triangle rectangle de côtés '+a+' et '+b+' avec carrés extérieurs');
 const font=Math.min(1.2,Math.max(.64,w/32));
 polys.forEach((points,i)=>{
  svg.append(draw('polygon',{points:points.map(p=>p.join(',')).join(' '),fill:['#90d8cc','#ffd36b','#b7ccea'][i],stroke:'#142c46','stroke-width':.12}));
  svg.append(draw('text',{x:points.reduce((t,p)=>t+p[0]/4,0),y:points.reduce((t,p)=>t+p[1]/4,0)+font*.35,
   'text-anchor':'middle','font-size':font,fill:'#142c46'},[a*a,b*b,a*a+b*b][i]));
 });
 svg.append(draw('polygon',{points:'0,0 '+a+',0 0,'+-b,fill:'#fff',stroke:'#142c46','stroke-width':.12}),
  draw('path',{d:'M .65 0 V -.65 H 0',fill:'none',stroke:'#142c46','stroke-width':.12}));
 for(const [x,y,v] of [[a/2,.7,a],[-.6,-b/2,b],[a/2+.2,-b/2-.4,'√'+(a*a+b*b)]]){
  svg.append(draw('text',{x,y,'font-size':font*.78,'text-anchor':'middle',fill:'#142c46'},v));
 }
 return svg;
}
export function visual(id){
 const family=mesureId(id);
 if(family)return discovery(family,reference[family]);
 const area=element('div',undefined,'demo'),controls=element('div',undefined,'controls'),picture=element('div',undefined,'diagram'),summary=element('p',undefined,'math');
 summary.setAttribute('aria-live','polite');area.append(controls,picture,summary);
 const state=id==='relatifs'?[-4,7]:id==='fractions'?[1,2,1,3]:id==='distributivite'?[3,2,4]:id==='proportionnalite'?[3,2,0]:[3,4];
 let step=1,common=false;
 function knob(label,i,min,max){controls.append(slider(label,min,max,state[i],x=>{state[i]=x;render();}));}
 function render(){
  picture.replaceChildren();
  const [a,b,c,d]=state;
  if(id==='relatifs'){
   picture.append(numberLine(a,b,step));
   summary.textContent=step===1?'Départ : '+minus(a):step===2?(b===0?'Aucun déplacement':Math.abs(b)+' unité(s) '+(b<0?'vers la gauche':'vers la droite')):minus(a)+' + ('+minus(b)+') = '+minus(a+b);
  }else if(id==='fractions'){
   const r=sum(a,b,c,d),units=Math.max(1,Math.ceil(r.num/r.den));
   picture.append(band(common?r.n1:a,common?r.den:b,units,'Première quantité'),band(common?r.n2:c,common?r.den:d,units,'Seconde quantité'));
   if(common)picture.append(band(r.num,r.den,units,'Somme des parts'));
   mathText(summary,common?`${a}/${b} + ${c}/${d} = ${r.n1}/${r.den} + ${r.n2}/${r.den} = ${r.num}/${r.den}`:`${a}/${b} + ${c}/${d}`);
  }else if(id==='distributivite'){
   picture.append(grouping(a,b,c));
   summary.textContent=`${a} × (${b} + ${c}) = ${a} × ${b} + ${a} × ${c} · ${a*b} pommes et ${a*c} poires · a(b + c) = ab + ac`;
  }else if(id==='proportionnalite'){
   const table=element('table'),values=[0,1,b,b*2].filter((v,i,l)=>l.indexOf(v)===i);
   for(const [label,items] of [['Quantité',values],['Prix (CHF)',values.map(v=>a*v+c)]]){
    const tr=element('tr'),th=element('th',label);th.scope='row';tr.append(th,...items.map(v=>element('td',pretty(v))));table.append(tr);
   }
   picture.append(table,pricePlot(a,c,b));
   summary.textContent=`${b} articles : ${chf(a*b+c)} · ${c?'Avec '+chf(c)+' de frais fixes, situation non proportionnelle.':'Coefficient : '+chf(a)+' par article.'}`;
  }else{
   picture.append(triangle(a,b));
   summary.textContent=`Aires : ${a*a} + ${b*b} = ${a*a+b*b} cm² · Hypoténuse : √${a*a+b*b} cm ≈ ${pretty(Math.sqrt(a*a+b*b))} cm.`;
  }
 }
 if(id==='relatifs'){
  knob('Départ',0,-10,10);knob('Déplacement',1,-10,10);
  controls.append(row(action('Voir le déplacement',()=>{step=2;render();}),action('Voir l’arrivée',()=>{step=3;render();}),action('Revenir au départ',()=>{step=1;render();})));
 }else if(id==='fractions'){
  knob('Numérateur A',0,0,8);knob('Dénominateur A',1,2,8);knob('Numérateur B',2,0,8);knob('Dénominateur B',3,2,8);
  const toggle=action('Découpage commun',()=>{common=!common;toggle.setAttribute('aria-pressed',String(common));render();});
  toggle.setAttribute('aria-pressed','false');controls.append(toggle);
 }else if(id==='distributivite'){knob('Sachets',0,1,7);knob('Pommes par sachet',1,1,7);knob('Poires par sachet',2,1,7);}
 else if(id==='proportionnalite'){knob('Prix unitaire en CHF',0,1,8);knob('Quantité',1,0,10);knob('Frais fixes en CHF',2,0,10);}
 else{knob('Côté a en cm',0,2,15);knob('Côté b en cm',1,2,15);}
 render();return area;
}

export function illustration(id,level=1){
 const family=mesureId(id);
 if(family){const wrap=element('div',undefined,'diagram');wrap.append(measureFigure(family));return wrap;}
 const box=element('div',undefined,'diagram');
 if(id==='relatifs')box.append(level===2?numberLine(-3,8):level===3?numberLine(-2,1):numberLine(-4,7));
 if(id==='fractions'){
  if(level===2)box.append(band(4,12,1,'Quatre douzièmes'),band(3,12,1,'Trois douzièmes'));
  else if(level===3)box.append(band(2,4,1,'Une moitié vaut deux quarts'),band(1,4,1,'Un quart'));
  else box.append(band(3,6,1,'Trois sixièmes'),band(2,6,1,'Deux sixièmes'));
 }
 if(id==='distributivite')box.append(level===2?grouping(4,3,5):level===3?grouping(3,2,1):grouping(3,2,4));
 if(id==='proportionnalite')box.append(level===2?pricePlot(2.5,0,6):level===3?pricePlot(2,0,3):pricePlot(3,0,2));
 if(id==='pythagore')box.append(triangle(3,4));
 return box;
}
