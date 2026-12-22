import {draw,graph,element as el} from '../grand-atlas/ui.mjs';

function grid(svg,x,y,size,depth=0){
 for(let i=0;i<100;i++)svg.append(draw('rect',{
  x:x+i%10*size,y:y+Math.floor(i/10)*size,width:size,height:size,
  fill:depth%2?'#ffd36b':'#90d8cc',stroke:'#142c46','stroke-width':0.55
 }));
}
export function model(id,layers=10){
 const caption={aire:'10 rangées de 10 carrés',volume:`${layers} couche(s) de 100 cubes`,pont:'1 dm³ = 1 L et 1 cm³ = 1 mL'}[id];
 const svg=graph('0 0 420 215',caption);
 const label=(x,y,value)=>draw('text',{x,y,fill:'#142c46','text-anchor':'middle','font-size':16},value);
 if(id==='aire'){
  grid(svg,20,12,16);
  svg.append(label(100,201,'1 dm²'),label(298,67,'10 × 10 = 100'),label(298,98,'1 dm² = 100 cm²'));
 }else if(id==='volume'){
  for(let i=0;i<layers;i++)grid(svg,36+i*6,85-i*7,9,i);
  svg.append(label(100,201,`${layers} × 100 = ${layers*100}`),label(295,88,'1 couche = 100 cm³'),label(295,119,'10 couches = 1 dm³'));
 }else{
  for(const [x,y,shape,amount] of [[18,28,'1 dm³','1 L'],[228,70,'1 cm³','1 mL']]){
   const size=id==='pont'&&x>200?51:94;
   svg.append(draw('path',{d:`M${x} ${y+18} l18 -18 h${size} v${size} l-18 18 z M${x} ${y+18} h${size} l18 -18 M${x+size} ${y+18} v${size}`,fill:'#ffd36b',stroke:'#142c46','stroke-width':2}),
    draw('path',{d:`M${x+size+39} ${y} v${size+18} h49 v-${size+18}`,fill:'#90d8cc',stroke:'#142c46','stroke-width':2}),
    label(x+size/2,y+size+44,shape),label(x+size+63,y+size+44,amount));
  }
  svg.append(label(210,202,'Modèles à des échelles différentes'));
 }
 return svg;
}
export function interactiveModel(id){
 const section=el('section'),visual=el('div'),status=el('p');
 section.append(visual,status);
 if(id==='volume'||id==='aire'){
  const input=el('input');input.type='range';input.min=id==='aire'?'0':'1';input.max='10';input.value=id==='aire'?'0':'1';
  const label=el('label',id==='aire'?'Nombre de rangées visibles':'Nombre de couches visibles');label.append(input);
  section.prepend(label);
  input.oninput=()=>{
   const count=Number(input.value);
   const drawing=model(id,count);
   if(id==='aire'){
    const cells=Array.from(drawing.querySelectorAll('rect'));
    if(!count){
     cells.forEach(cell=>cell.remove());
     drawing.prepend(draw('rect',{x:20,y:12,width:160,height:160,fill:'#90d8cc',stroke:'#142c46'}));
    }else cells.slice(count*10).forEach(cell=>cell.setAttribute('opacity','.14'));
   }
   visual.replaceChildren(drawing);
   status.textContent=id==='aire'?`${count} × 10 = ${count*10} carrés de 1 cm²`:`${count} × 100 = ${count*100} cubes de 1 cm³`;
  };
  input.oninput();
 }else{
  const input=el('input'),label=el('label','Nombre de cubes identiques');
  input.type='range';input.min='1';input.max='8';input.value='1';label.append(input);
  section.prepend(label);
  visual.append(model(id));
  const cubes=el('div');visual.append(cubes);
  input.oninput=()=>{
   const count=Number(input.value),diagram=graph('0 0 420 55',count+' cubes identiques');
   for(let i=0;i<count;i++){
    const x=4+i*51;
    diagram.append(draw('path',{d:`M${x} 18 l10 -9 h26 v26 l-10 9 h-26 z m0 0 h26 l10 -9 m-10 9 v26`,fill:'#ffd36b',stroke:'#142c46','stroke-width':1.5}));
   }
   cubes.replaceChildren(diagram);
   status.textContent=`${count} dm³ = ${count} L · ${count} cm³ = ${count} mL`;
  };
  input.oninput();
  section.append(el('p','Un cube de 1 m de côté contient 1 000 cubes de 1 dm³. Son volume correspond à 1 000 L.'));
 }
 return section;
}
