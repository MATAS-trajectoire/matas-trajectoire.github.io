import {reference} from '../maitres-des-mesures/content.mjs';
import {families} from '../maitres-des-mesures/conversion.mjs';
import {draw,graph} from './ui.mjs';
export const mesureId=id=>id?.startsWith('convertir-')&&Object.hasOwn(reference,id.slice(10))?id.slice(10):null;
const ids=Object.keys(reference);
const words={
 longueur:'mètre mètres centimetre centimètres millimètre millimètres kilomètres distance règle unités de longueur',
 masse:'kilogramme kilogrammes gramme grammes milligramme tonne quintal balance unités de masse',
 capacite:'litre litres millilitres centilitres capacité bouteille unités de capacité'
};
export const measureTopics=ids.map(id=>({
 id:'convertir-'+id,title:reference[id].title,collection:'mesures',words:words[id]+' conversion tableau de conversion déplacer la virgule',
 requirements:['produit','division'],description:reference[id].example,related:ids.filter(other=>other!==id).map(other=>'convertir-'+other),
 activities:[['S’entraîner dans Les maîtres des mesures','../maitres-des-mesures/#entrainer/'+id]]
}));
export const measureLessons=Object.fromEntries(ids.map(id=>{
 const d=reference[id];
 return ['convertir-'+id,{formal:d.formal,other:d.other,simple:d.simple,rule:d.formal,example:d.example,
  visual:'Observe comment une même mesure s’exprime avec deux unités.',steps:d.steps,traps:[[d.trap,'Repère l’unité de départ et l’unité d’arrivée.','Quel facteur les relie ?']]}];
}));
export function measureFigure(id){
 const svg=graph('0 0 500 160',id==='longueur'?'Une règle de 1 m divisée en 10 décimètres':id==='masse'?'Une balance en équilibre avec deux masses de 500 g en face de 1 kg':'Un litre et deux récipients de 500 mL');
 const text=(x,y,s)=>draw('text',{x,y,'text-anchor':'middle',fill:'#142c46','font-size':19},s);
 const rect=(x,y,width,height,fill)=>draw('rect',{x,y,width,height,fill,stroke:'#142c46','stroke-width':2});
 if(id==='longueur'){
  svg.append(rect(30,55,440,45,'#ffd36b'));
  for(let i=0;i<=10;i++){
   svg.append(draw('line',{x1:30+i*44,x2:30+i*44,y1:55,y2:75,stroke:'#142c46','stroke-width':2}),text(30+i*44,125,String(i)));
  }
  svg.append(text(250,34,'1 m = 10 dm · graduations en dm'));
 }else if(id==='masse'){
  svg.append(draw('path',{d:'M 95 103 H 405 M 250 103 V 143 M 210 143 H 290',stroke:'#142c46','stroke-width':4,fill:'none'}),
   rect(110,61,87,40,'#ffd36b'),rect(291,61,45,40,'#90d8cc'),rect(339,61,45,40,'#90d8cc'),
   text(154,53,'1 kg'),text(311,53,'500 g'),text(365,30,'500 g'));
 }else{
  svg.append(rect(94,31,78,104,'#90d8cc'),rect(245,83,78,52,'#90d8cc'),rect(332,83,78,52,'#90d8cc'),
   text(133,23,'1 L'),text(284,76,'500 mL'),text(371,76,'500 mL'));
 }
 return svg;
}
export function unitMatches(query,id){
 const pieces=query.normalize('NFC').match(/\p{L}+/gu)??[];
 return pieces.filter(piece=>families[id].units.some(u=>u.symbol.toLowerCase()===piece.toLowerCase())&&!(piece.toLowerCase()==='m'&&!/\d\s*m\b|\bm\b\s+(en|vers)/i.test(query))).length;
}
