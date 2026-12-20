import {transformations,traps,normalize,tokenize,sentence,skills,hints,reason} from './corpus.mjs';
export const activities={
 domino:['L’effet domino','Anticipe les mots qui vont changer.'],
 metamorphe:['Le métamorphe','Transforme le groupe demandé.'],
 reparateur:['Le réparateur d’accords','Repère les erreurs, puis corrige les formes.'],
 chaines:['Le maître des chaînes','Relie les donneurs et les receveurs.'],
 piege:['Le piège des accords','Déjoue les pièges de la phrase.'],
 grande:['La grande transformation','Réécris toute la phrase en conservant ce qui convient.']
};
export const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const same=(a,b)=>normalize(a)===normalize(b);
const row=(id,activity,level,base,steps,tags={})=>({id,activity,level,base,steps,...tags});
const task=(q,kind,prompt,skill,extra={})=>({...q,kind,prompt,skill,...extra});
const choices=items=>shuffle([...new Map(items.map(value=>[normalize(value),value])).values()]);
const tokenOptions=words=>words.flatMap((label,i)=>/^[,.!?;:]$/.test(label)?[]:[[i,label]]);
const features=t=>t.direction==='genre'?t.gender:t.direction==='nombre'?t.number:t.features;
const change=t=> 'Mets '+(t.object?'le groupe complément':'le groupe sujet')+' « '+t.gn+' » au '+features(t)+'.';
const transformMeta=t=>({direction:t.direction,gender:t.gender,number:t.number,skills:t.skills});
function transformTask(t,activity,blind){
 const base={id:activity+'-'+t.id,t,source:t.source,expected:t.answer};
 const skill=activity==='domino'?'changements':'transformation';
 const config=[...transformMeta(t).skills,skill];
 let q;
 if(activity==='domino'){
  q=task(base,'select',change(t)+' Sélectionne les mots dont la forme écrite change.',skill,{
   options:tokenOptions(t.a),answer:t.changed,distinguish:true
  });
 }else if(activity==='metamorphe'){
  const ids=t.target;
  const expected=ids.map(i=>t.b[i]).join(' ').replace(/’ /g,'’');
  q=task({...base,expected},t.level<=2&&!blind?'fields':'phrase',
   change(t)+' Écris le nouveau groupe.','transformation',{ids,answer:expected,group:true});
 }else{
  q=task(base,'phrase','Réécris la phrase. '+change(t),'transformation',{ids:t.b.map((_,i)=>i),answer:t.answer});
 }
 return row(base.id,activity,t.level,t.base,[q],{...transformMeta(t),skills:config});
}
// Les séries historiques du Domino portaient le même identifiant que la réécriture.
export const reportedSkill=({activity,skill})=>activity==='domino'&&skill==='transformation'?'changements':skill;

const firstTransform=transformations.filter(t=>/(?:-0-[123]|-1-3)$/.test(t.id));
const repairContexts=firstTransform.filter(t=>t.changed.length>=2&&t.changed.some(i=>t.tokens[i].role==='nom'||t.tokens[i].role==='adj'||t.tokens[i].role==='verbe'));
const seenRepairs=new Set();
const repairs=[];
for(const t of repairContexts){
 if(seenRepairs.has(t.base))continue;
 seenRepairs.add(t.base);
 const ord=seenRepairs.size;
 const canUse=t.changed.filter(i=>t.tokens[i].role!=='det');
 const nominal=canUse.filter(i=>['nom','adj'].includes(t.tokens[i].role));
 const errorIds=ord%6===0?[]:ord%5===0&&nominal.length&&canUse.some(i=>t.tokens[i].role==='verbe')?
  [nominal[0],canUse.find(i=>t.tokens[i].role==='verbe')]:[canUse.at(-1)];
 const bad=t.b.map((w,i)=>errorIds.includes(i)?t.a[i]:w);
 const source=sentence(bad),id='repair-'+t.base;
 const base={id,t,source,expected:t.answer};
 repairs.push(row(id,'reparateur',t.level,t.base,[
  task(base,'select','Sélectionne les mots mal accordés.','repère',{options:tokenOptions(bad),answer:errorIds,none:true}),
  ...(errorIds.length?[task({...base,id:id+'-corrige'},'fields','Écris uniquement les formes corrigées.','transformation',{ids:errorIds,labels:errorIds.map(i=>bad[i])})]:[])
 ],transformMeta(t)));
}
for(const x of traps.filter(t=>!['invariable','irrégulier'].includes(t.type))){
 const id='repair-'+x.id,err=traps.indexOf(x)%7!==0,base={id,source:err?x.wrongPhrase:x.source,expected:x.source,trap:x,explanation:x.explanation};
 repairs.push(row(id,'reparateur',x.level,x.id,[
  task(base,'select','Sélectionne les mots mal accordés.','repère',{options:tokenOptions(tokenize(base.source)),answer:err?[x.position]:[],none:true}),
  ...(err?[task({...base,id:id+'-corrige'},'word','Écris la forme corrigée de « '+x.wrong+' ». ',x.skill,{answer:x.correct})]:[])
 ],{skills:[x.skill]}));
}
function chain(t,blind){
 const id='chain-'+t.id;
 const groups=t.graph.filter(g=>g.to.length);
 const context={t,source:t.answer,expected:t.answer};
 const steps=[];
 for(const [index,g] of groups.entries()){
  const items=[g.from,...groups.filter(item=>item!==g).map(item=>item.from),...t.b.filter(w=>w.length>2&&normalize(w)!==normalize(g.from))];
  const alternatives=choices(items.slice(0,6)).map(w=>[w,w]);
  const target=g.to.map(i=>t.b[i]).join(', ');
  const part=task({...context,id:id+'-'+index},'single','Identifie le donneur d’accord de « '+target+' ».','donneur',{
   options:alternatives,answer:g.from,explanation:g.from+' → '+target+' · '+g.meaning
  });
  if(blind||t.level<=2)steps.push(part);
  if(blind||t.level>=3)steps.push(task({...context,id:id+'-'+index+'-liens'},'select',
   blind?'Sélectionne les receveurs de cette chaîne.':'Relie « '+g.from+' » à ses receveurs d’accord.','donneur',{
    options:tokenOptions(t.b),answer:g.to,donor:blind?null:g.from,explanation:g.from+' → '+target+' · '+g.meaning
   }));
 }
 return row(id,'chaines',t.level,t.base,steps,transformMeta(t));
}
function trap(x,index,blind){
 const base={id:'piege-'+x.id,trap:x,source:x.blank,expected:x.source,explanation:x.explanation};
 const donor=task({...base,id:base.id+'-donneur'},'single','Identifie le donneur d’accord ou la règle qui s’applique.','donneur',{
  options:choices([x.from,x.other]).map(w=>[w,w]),answer:x.from
 });
 const lemma={t1:'tomber',t2:'aboyer',t3:'regarder',t4:'travailler',t5:'briller',t6:'apparaître',
  t7:'jouer',t8:'dormir',t12:'expliquer',t15:'cheval',t16:'nouveau',t17:'beau',t18:'écrire',
  t20:'écrire',t21:'arriver',t22:'partir',t23:'réparer',t53:'fermer',t54:'prendre',t55:'prendre',
  t56:'perdre',t57:'perdre',t58:'décoller',t59:'déchirer',t62:'bijou'}[x.id];
 const writeForm=Boolean(lemma)&&(blind||index%2===0);
 const invariableOptions={t13:['petites','filles','avancent'],t14:['grandes','fenêtres','propres'],t60:['Ces','robots','avancent'],t61:['Les','étoiles','brillent']};
 const form=x.type==='invariable'?task({...base,source:x.source},'single',
  'Si le groupe sujet passe au singulier, lequel de ces mots reste identique ?',x.skill,{
   answer:x.correct,options:choices([x.correct,...invariableOptions[x.id]]).map(w=>[w,w])
  }):task(base,writeForm?'word':'single',writeForm?'Complète la phrase avec la forme correcte de « '+lemma+' ».':'Choisis la forme qui complète la phrase.',x.skill,{
   answer:x.correct,options:choices([x.correct,x.wrong]).map(w=>[w,w])
  });
 return row(base.id,'piege',x.level,x.id,blind?[index%3===0?donor:form]:[donor,form],{skills:[x.skill,'piège','donneur']});
}
export function bank(activity,level=6,blind=false){
 if(['domino','metamorphe','grande'].includes(activity))return transformations.filter(t=>t.level<=level).map(t=>transformTask(t,activity,blind));
 if(activity==='reparateur')return repairs.filter(t=>t.level<=level).map(t=>blind?{...t,steps:t.steps.slice(0,1)}:t);
 if(activity==='chaines')return firstTransform.filter(t=>t.level<=level&&t.graph.some(g=>g.to.length)).map(t=>chain(t,blind));
 if(activity==='piege')return traps.filter(t=>t.level<=level).map((t,i)=>trap(t,i,blind));
 return [];
}
function sample(rows,size,used=new Set()){
 const chosen=[];
 for(const r of shuffle(rows)){
  if(used.has(r.base))continue;
  used.add(r.base);chosen.push(r);
  if(chosen.length>=size)break;
 }
 return chosen;
}
export function series({activity,level=6,size=5,mode='libre',filters={}}){
 const blind=mode==='ultime'||mode==='diagnostic';
 if(mode==='diagnostic'){
  const used=new Set();
  const pick=(a,n,predicate)=>sample(bank(a,6,true).filter(predicate),n,used);
  return shuffle([
   ...pick('metamorphe',3,t=>t.level<=2&&t.direction==='genre'),
   ...pick('metamorphe',3,t=>t.level<=2&&t.direction==='nombre'),
   ...pick('domino',2,t=>t.level===3),
   ...pick('chaines',2,t=>t.level>=3),
   ...pick('reparateur',3,t=>t.level<=5),
   ...pick('grande',3,t=>t.level===4),
   ...pick('piege',4,t=>t.level===5||t.steps[0].trap?.type==='attribut'),
   ...pick('piege',2,t=>t.level===6),
  ].map(task=>({...task,steps:task.steps.slice(0,1)})));
 }
 if(mode==='parcours'){
  const stages=[
   [['domino',3],['metamorphe',2]],[['metamorphe',3],['chaines',2]],
   [['domino',2],['reparateur',2],['chaines',1]],[['grande',3],['chaines',2]],
   [['piege',4],['reparateur',1]],[['piege',3],['grande',2]]
  ];
  const used=new Set();
  return stages[level-1].flatMap(([a,n])=>sample(bank(a,level).filter(t=>t.level===level),n,used));
 }
 const tags=Object.entries(filters).filter(([,v])=>v);
 return sample(bank(activity,level,blind).filter(t=>tags.every(([k,v])=>k==='skill'?t.skills.includes(v):t[k]===v)),size);
}
const cleanWords=input=>tokenize(String(input??'')).filter(x=>!/^[,.!?;:]$/.test(x)).map(normalize);
export function grade(q,given){
 if(q.kind==='select'){
  const selected=given==='none'?[]:given??[];
  const missing=q.answer.filter(id=>!selected.includes(id));
  const extra=selected.filter(id=>!q.answer.includes(id));
  const problems=q.distinguish?[...new Set([...missing.map(i=>q.t.tokens[i].role),...extra.map(i=>q.t.changed.includes(i)?q.t.tokens[i].role:'stable')])]:[q.skill];
  return {ok:!missing.length&&!extra.length,problems,missing,extra};
 }
 if(q.kind==='single'||q.kind==='word'){
  const ok=same(given,q.answer);
  return {ok,problems:ok?[]:[q.skill]};
 }
 const expected=q.ids.map(i=>q.t.b[i]);
 const tokens=cleanWords(given);
 let cursor=0;
 const widths=expected.map(word=>cleanWords(word).length);
 const values=q.kind==='fields'?expected.map((_,i)=>given?.[i]??''):widths.map(width=>{
  const value=tokens.slice(cursor,cursor+width).join(' ');cursor+=width;return value;
 });
 // Si l'alignement n'est pas fiable, ne pas attribuer un type d'erreur à un mot.
 if(q.kind==='phrase'&&cursor!==tokens.length)return {ok:false,problems:[q.skill],unaligned:true};
 const details=q.ids.map((id,i)=>({id,expected:expected[i],given:values[i],role:q.t.tokens[id].role,ok:same(values[i],expected[i])}));
 const problems=[...new Set(details.filter(d=>!d.ok).map(d=>d.role))];
 return {ok:!problems.length,problems,details};
}
export function expected(q){
 if(q.kind==='select')return q.answer.length?q.answer.map(id=>q.options.find(([i])=>i===id)[1]).join(' · '):'Aucune erreur d’accord';
 if(q.kind==='fields')return q.ids.map(i=>q.t.b[i]).join(' · ');
 return q.answer;
}
export function describe(q,given){
 if(q.kind==='select')return given==='none'?'Aucune erreur d’accord':(given??[]).map(i=>q.options.find(([id])=>id===i)?.[1]).filter(Boolean).join(' · ');
 if(q.kind==='fields')return q.ids.map((_,i)=>given?.[i]??'').join(' · ');
 return String(given??'');
}
export function explain(q,result){
 if(result.unaligned)return 'Compare le nombre et l’ordre des mots avec la phrase proposée. Les accords ne peuvent pas être isolés ici.';
 if(result.details){
  const errors=result.details.filter(d=>!d.ok);
  return (errors.length?errors:result.details.filter(d=>d.role!=='stable').slice(0,3)).map(d=>reason(q.t,d.id)).join(' ');
 }
 if(q.explanation)return q.explanation;
 if(q.trap)return q.trap.explanation;
 if(q.distinguish)return q.answer.map(i=>q.t.a[i]+' → '+q.t.b[i]).join(' · ');
 if(q.none)return q.answer.length?q.answer.map(i=>reason(q.t,i)).join(' '):'Les accords de cette phrase sont déjà corrects.';
 return hints[q.skill];
}
export function remediation(problem){
 const {skill,base}=problem;
 const writer=t=>({...t,steps:[t.steps[0]]});
 const mixed=['verbe','attribut','être','avoir','participe','donneur','piège'].includes(skill);
 const pool=mixed?bank('piege',6).filter(t=>skill==='donneur'||skill==='piège'||t.skills.includes(skill)).map(t=>({...t,steps:[t.steps[skill==='donneur'||skill==='piège'?0:1]]})):
  skill==='repère'?bank('reparateur',6).map(writer):
  bank('grande',6).filter(t=>skill==='transformation'||skill==='stable'||t.skills.includes(skill)).map(t=>{
   if(['stable','transformation'].includes(skill))return t;
   const q=t.steps[0],ids=q.t.changed.filter(i=>q.t.tokens[i].role===skill);
   return {...t,steps:[{...q,kind:'fields',ids,skill,prompt:'Effectue la transformation. '+change(q.t)+' Écris les formes demandées.'}]};
  });
 return sample(pool.filter(t=>t.base!==base),4);
}
