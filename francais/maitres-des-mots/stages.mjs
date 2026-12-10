import {grammar} from './bank.mjs?v=3';
import {manipulations,contextualClass} from './manipulations.mjs?v=3';
import {title,issue} from './engine.mjs?v=3';

const selection=(data,options,answer,explanation,problem)=>({
 ...data,kind:'single',options,answer,explanation,problem
});
const classOptions=choices=>choices.map(c=>[c,title(c)]);
export function camManipulation(t){
 const m=manipulations[t.pair.id];
 return selection({id:t.id+':manipulation',classes:[],line:m.line,prompt:m.prompt},
  m.options.map(x=>[x,x]),m.answer,m.explanation,()=>issue(m.focus,null,'manipulation'));
}
export function stepsFor(t,blind){
 if(t.kind==='tri'&&t.items.length>1)return t.items.map(item=>({...t,id:item.id,items:[item],classes:[item.c],prompt:'À quelle classe appartient le mot en gras ?'}));
 if(t.kind==='cam'){
  const identities=t.lines.map(({line},i)=>{
   const c=t.pair.classes[i];
   const retry={v:'Essaie de mettre la phrase à un autre temps.',n:'Observe le déterminant placé devant le mot.',a:'Cherche quel nom le mot précise.',d:'Observe le nom juste après le mot.',p:'Vérifie si le mot reprend un élément du contexte.',b:'Vérifie si le mot précise la manière de faire l’action.',r:'Cherche quel groupe le mot introduit.'}[c];
   return selection({id:t.id+':'+i,classes:[c],line,word:t.pair.word,retry,prompt:i===0?'À quelle classe appartient « '+t.pair.word+' » ?':'Et dans cette phrase ?'},
    classOptions(t.choices),c,contextualClass(t.pair,i),choice=>issue(c,choice));
  });
  return t.just?[...identities,camManipulation(t)]:identities;
 }
 if(t.kind==='odd'){
  const e=t.entry, found=e.items.find(x=>x.c===e.other);
  return [
   selection({id:t.id+':intrus',classes:[],prompt:'Quel mot est l’intrus ?'},
    e.items.map(x=>[x.word,x.word===x.line?x.word:x.word+' · '+x.line]),found.word,'« '+found.word+' » appartient à la classe « '+title(found.c).toLowerCase()+' ». Les trois autres appartiennent à une même classe.',()=>issue(e.common,null,'intrus',e.other)),
   selection({id:t.id+':classe',classes:[e.common],prompt:'Quelle est la classe des trois autres mots ?',line:e.items.filter(x=>x!==found).map(x=>x.line).join(' · ')},
    classOptions(Object.keys(grammar)),e.common,'Ces trois mots appartiennent à la classe « '+title(e.common).toLowerCase()+' ».',choice=>issue(e.common,choice))
  ];
 }
 if(t.kind==='repair'&&!t.entry.transform&&!blind){
  const e=t.entry,i=e.bad.findIndex((x,j)=>x!==e.correct[j]), line=e.bad.join(' ')+'.';
  return [
   selection({id:t.id+':observe',classes:[],line,prompt:'Quel mot dois-tu corriger ?'},
    e.bad.map((word,j)=>[j,word]),i,'Tu as repéré le mot à modifier.',()=>issue(e.focus,null,'accord','repérage')),
   selection({id:t.id+':classe',classes:[e.focus],line,word:e.bad[i],prompt:'À quelle classe appartient « '+e.bad[i]+' » ?'},
    classOptions(Object.keys(grammar)),e.focus,'Le mot « '+e.bad[i]+' » est de la classe « '+title(e.focus).toLowerCase()+' ».',choice=>issue(e.focus,choice)),
   {...t,id:t.id+':réécris',classes:[],guided:true,prompt:'Réécris la phrase entière en corrigeant l’accord.'}
  ];
 }
 return [t];
}
