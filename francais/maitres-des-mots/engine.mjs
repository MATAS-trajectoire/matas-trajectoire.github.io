import {manipulations} from './manipulations.mjs?v=4';
import {grammar,levels,sentences,sorting,camPairs,oddities,repairs,transformations,labs,serialize} from './bank.mjs?v=4';
export const keys=Object.keys(grammar);
export const title=c=>grammar[c][0];
export const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[’']/g,'’').trim().replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ').replace(/ +([,;])/g,'$1').replace(/\s+([!?])/g,' $1');
export const shuffle=(a,rng=Math.random)=>{
 const result=[...a];
 for(let i=result.length-1;i>=1;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
};
export const classHelp=c=>grammar[c]?.slice(2).join(' · ')??'Compare les mots et fais un essai de transformation.';
export function why(c,word){
 const lines={
  n:'Ce mot nomme une personne, un animal, un objet, un lieu ou une idée.',
  d:'Ce mot accompagne un nom dans son groupe.',
  a:'Ce mot précise un nom ou un pronom et peut s’accorder.',
  v:'Ce mot est une forme verbale. Essaie de changer le temps ou la personne.',
  p:'Ce mot peut désigner une personne ou reprendre un élément du contexte.',
  b:'Ce mot précise souvent une action, une qualité ou le moment.',
  r:'Ce mot introduit un complément.',
  c:'Ce mot relie des éléments ou introduit une subordonnée.',
  i:'Ce mot peut s’employer seul pour exprimer une réaction ou appeler.'
 };
 return '« '+word+' » → '+title(c)+'. '+lines[c];
}
const verdict=(ok,misses=[],detail='',text='')=>({ok,misses,detail,text});
export function hunt(s,classes,level){
 const expected=s.tokens.flatMap((t,i)=>classes.includes(t.c)?[i]:[]);
 return {id:s.id+':'+classes.join(''),kind:'hunt',s,classes,prompt:'Sélectionne '+classes.map(c=>(['r','c','i'].includes(c)?'toutes les ':'tous les ')+title(c).toLowerCase()+'s').join(' et ')+' dans la phrase.',count:level===1?expected.length:null,expected};
}
export function classify(items,choices){
 return {kind:'tri',id:items.map(x=>x.id).join('+'),items,classes:[...new Set(items.map(x=>x.c))],choices,
  prompt:items.length===1?'À quelle classe appartient le mot en gras ?':'Choisis une classe pour chacun des mots en gras.'};
}
const roman=['Première phrase','Deuxième phrase'];
export function chameleon(pair,choices,level){
 const just=level>=5;
 return {id:pair.id,kind:'cam',pair,choices,just,classes:[...new Set(pair.classes)],
  prompt:'Observe « '+pair.word+' » dans deux phrases.',
  lines:pair.lines.map((x,i)=>({caption:roman[i],line:x})),
  manipulations:just?shuffle(manipulations[pair.id].options):[]};
}
export const odd=entry=>({id:entry.id,kind:'odd',entry,classes:[entry.common,entry.other],
 prompt:'Choisis l’intrus, puis indique la classe des trois autres.'});
export function lab(entry,phase){
 return {id:entry.id+':'+phase,kind:'lab',entry,phase,classes:[...new Set(entry.classes)],
  prompt:['Assemble une phrase dans l’ordre indiqué.','Choisis les mots qui conviennent et assemble la phrase.','Complète les emplacements proposés.','Rédige une phrase selon le modèle de classes, puis relis-la.'][phase]};
}
export function repair(entry){
 const changes=entry.before===undefined&&entry.bad.length===entry.correct.length?entry.correct.filter((word,i)=>word!==entry.bad[i]):[];
 const wordAnswer=!entry.transform&&changes.length===1?changes[0]:null;
 return {id:entry.id,kind:entry.before?'transform':'repair',entry:{...entry,wordAnswer},classes:[entry.focus],prompt:entry.before?entry.instruction:entry.transform?'Transforme cette phrase au pluriel.':wordAnswer?'Corrige le mot incorrect. Écris uniquement le mot corrigé.':'Réécris la phrase en corrigeant les accords.'};
}
export const issue=(c,found=null,type='classe',detail='')=>({c,found,type,detail,key:[type,c,found??''].join(':')});
export function evaluate(t,value){
 if(t.kind==='single'){
  const ok=value===t.answer;
  return {...verdict(ok,ok?[]:[t.problem(value)],ok?t.explanation:(t.retry??(t.id.endsWith(':manipulation')?'Observe ce qui change dans chaque proposition.':'Compare ta réponse à la phrase et essaie à nouveau.')),t.options.find(x=>x[0]===t.answer)?.[1]??''),explanation:t.explanation};
 }
 if(t.kind==='hunt'){
  const missing=t.expected.filter(i=>!value.includes(i));
  const wrong=value.filter(i=>!t.expected.includes(i));
  const ok=!missing.length&&!wrong.length;
  const errors=[...wrong.flatMap(i=>t.s.tokens[i]?.c?(t.classes.length===1?[issue(t.classes[0],t.s.tokens[i].c)]:[issue(null,t.s.tokens[i].c,'sélection')]):[]),...missing.map(i=>issue(t.s.tokens[i].c))];
  const token=t.s.tokens[wrong[0]];
  const hint=token?.c?why(token.c,token.text)+(missing.length?' Il reste '+missing.length+' mot'+(missing.length>1?'s.':'.'):''):'Relis la phrase : il reste '+missing.length+' mot'+(missing.length===1?' à trouver.':'s à trouver.');
  return {...verdict(ok,errors,ok?'Tous les mots attendus sont repérés.':hint,t.expected.map(i=>t.s.tokens[i].text).join(' · ')),wrong,missing};
 }
 if(t.kind==='tri'||t.kind==='cam'){
  const expected=t.kind==='tri'?t.items.map(x=>x.c):t.pair.classes;
  const words=t.kind==='tri'?t.items.map(x=>x.s.tokens[x.index].text):expected.map(()=>t.pair.word);
  const wrong=expected.flatMap((c,i)=>value[i]===c?[]:[i]);
  if(wrong.length){
   const i=wrong[0];
   return verdict(false,wrong.map(j=>issue(expected[j],value[j]||null)),'Observe les mots voisins. Essaie de changer le temps ou de remplacer le mot.',expected.map(title).join(' · '));
  }
  if(t.just&&value[2]!==manipulations[t.pair.id].answer)return verdict(false,[issue(expected[0],null,'manipulation')],'Choisis une transformation de la phrase qui aide à vérifier la classe.',expected.map(title).join(' · ')+' · '+manipulations[t.pair.id].answer);
  return verdict(true,[],t.kind==='cam'?'Le contexte change la classe du mot. '+t.pair.test:'Classement confirmé.',expected.map(title).join(' · '));
 }
 if(t.kind==='odd'){
  const {entry:e}=t;
  const ok=value.word===e.items.find(x=>x.c===e.other).word&&value.common===e.common;
  return verdict(ok,ok?[]:[issue(e.common,value.common||null,'intrus',e.other)],ok?'Trois mots de la classe « '+title(e.common).toLowerCase()+' » et une occurrence de la classe « '+title(e.other).toLowerCase()+' ».':'Compare la classe du mot choisi à celle des trois autres.',e.items.find(x=>x.c===e.other).word+' · classe commune : '+title(e.common));
 }
 if(t.kind==='lab'){
  if(t.phase===3)return {...verdict(null,[],'Relis ta phrase avec les trois vérifications. Le bilan garde cette production hors score automatique.',t.entry.text),manual:true};
  const target=t.entry.text;
  const variants=[target,...(t.phase===1&&t.entry.alternate?[serialize(t.entry.alternate)]:[])];
  const ok=variants.some(x=>normalize(value)===normalize(x));
  return verdict(ok,ok?[]:[issue(null,null,'construction')],ok?'La phrase respecte l’ordre demandé.':'Reprends l’ordre des classes et vérifie les accords.',target);
 }
 if(t.kind==='repair'||t.kind==='transform'){
  const e=t.entry,target=e.wordAnswer??(e.correct?e.correct.join(' ')+'.':e.after);
  const ok=normalize(value)===normalize(target);
  return verdict(ok,ok?[]:[issue(e.focus,null,'accord',e.transform?'nombre':e.instruction??'')],ok?e.rule:'Vérifie cette règle. '+e.rule,target);
 }
 return verdict(false,[],'Reprends la consigne.');
}
export function answers(t){
 if(t.kind==='single')return t.answer;
 if(t.kind==='hunt')return t.expected;
 if(t.kind==='tri')return t.items.map(x=>x.c);
 if(t.kind==='cam')return [...t.pair.classes,...(t.just?[manipulations[t.pair.id].answer]:[])];
 if(t.kind==='odd')return {word:t.entry.items.find(x=>x.c===t.entry.other).word,common:t.entry.common};
 if(t.kind==='lab')return t.entry.text;
 return t.entry.wordAnswer??(t.entry.correct?t.entry.correct.join(' ')+'.':t.entry.after);
}
const safe=(s,allowed)=>s.tokens.every(t=>!t.c||allowed.includes(t.c));
export function candidates(mode,level,selected,{ultimate=false,diagnostic=false}={}){
 const allowed=[...levels[level-1][1]], targets=selected.length?selected:allowed;
 const use=c=>targets.includes(c);
 const pool=sentences.filter(s=>safe(s,allowed));
 if(mode==='chasseur')return pool.flatMap(s=>{
  const found=targets.filter(c=>s.tokens.some(t=>t.c===c));
  return [...found.map(c=>hunt(s,[c],level)),...(level>=5&&found.length>=2?[hunt(s,found.slice(0,2),level)]:[])];
 });
 if(mode==='tri'){
  const examples=sorting.filter(x=>use(x.c)&&safe(x.s,allowed));
  const max=level===1?3:level<=3?5:9;
  return examples.map((x,i)=>{
   const y=examples.find((y,j)=>j>i&&y.s.id!==x.s.id&&y.c!==x.c);
   const items=level>=4&&!diagnostic&&i%4===0&&y?[x,y]:[x];
   const needed=[...new Set(items.map(x=>x.c))];
   return classify(items,shuffle([...needed,...shuffle(allowed.filter(c=>!needed.includes(c))).slice(0,max-needed.length)]));
  });
 }
 if(mode==='cameleon')return camPairs.filter(pair=>pair.classes.every(c=>allowed.includes(c))&&pair.classes.some(use)).map(pair=>chameleon(pair,allowed,level));
 if(mode==='intrus')return oddities.filter(e=>[e.common,e.other].every(c=>allowed.includes(c))&&[e.common,e.other].some(use)).map(odd);
 if(mode==='laboratoire')return labs.filter(e=>e.classes.every(c=>allowed.includes(c))&&e.classes.some(use)).map((e,i)=>lab(e,ultimate?i%3:level>=6?i%4:Math.min(level-1,2)));
 if(mode==='reparateur')return [...repairs.filter(e=>(level>=5||!e.transform)&&allowed.includes(e.focus)&&use(e.focus)),...(level>=6?transformations.filter(e=>use(e.focus)):[])].map(repair);
 return [];
}
export function uniqueItems(list,count,excluded=[]){
 const candidates=shuffle(list), used=new Set(excluded), picked=[];
 for(const t of candidates){
  const sig=t.s?.id??t.items?.[0]?.s.id??t.id;
  if(used.has(sig))continue;
  used.add(sig);picked.push(t);
  if(picked.length===count)break;
 }
 return picked;
}
export function session(mode,level,selected,{cover=false}={}){
 const goals=cover?[...levels[level-1][1]]:selected;
 if(mode==='diagnostic')return shuffle(keys.flatMap(c=>{
  const [item]=uniqueItems(candidates('tri',6,[c],{diagnostic:true}),1);
  return [item,...uniqueItems(candidates('chasseur',4,[c]),1,[item.items[0].s.id])];
 }));
 const coverage=(options,limit,initial=[])=>{
  const out=[...initial], remaining=new Set([...goals].filter(c=>!out.some(t=>t.classes.includes(c))));
  const signature=t=>t.s?.id??t.items?.[0]?.s.id??t.id;
  const available=shuffle(options.filter(t=>!out.some(existing=>signature(existing)===signature(t))));
  while(out.length<limit&&available.length){
   let best=0, count=-1;
   for(let i=0;i<available.length;i++){
    const gain=available[i].classes.filter(c=>remaining.has(c)).length;
    if(gain>count){best=i;count=gain;}
   }
   const [next]=available.splice(best,1);
   out.push(next);next.classes.forEach(c=>remaining.delete(c));
   for(let i=available.length-1;i>=0;i--)if(signature(available[i])===signature(next))available.splice(i,1);
  }
  return out;
 };
 if(mode==='ultime'){
  const types=['chasseur','tri','cameleon','intrus','laboratoire','reparateur'];
  const usable=types.map(m=>candidates(m,level,selected,{ultimate:true})).filter(x=>x.length);
  if(!usable.length)return [];
  const core=usable.flatMap(list=>uniqueItems(list,1));
  return shuffle(coverage(usable.flat(),9,core));
 }
 const q=candidates(mode,level,selected);
 if(mode==='laboratoire'&&level>=6){
  const out=[];
  for(const phase of [0,1,2,3])coverage(q.filter(t=>t.phase===phase),out.length+1,out).slice(-1).forEach(t=>{if(!out.includes(t))out.push(t);});
  return out;
 }
 return coverage(q,mode==='cameleon'?5:Math.max(goals.length,mode==='reparateur'||mode==='laboratoire'?4:5));
}
