import {morePast,morePerfect,moreCompare,morePastRepair,morePerfectRepair,advancedRight,stories,lexicalHelp} from './expansion.mjs';
import {interviewGroups} from './interviews.mjs';
import {families, irregular, regular, spelling} from './verbs.mjs';
import {past, perfect, right, compare, magic, pastRepair, perfectRepair, interviews} from './sentences.mjs';

export const spaces = ['Irregular verbs','Regular verbs','Past simple','Present perfect'];
export const activities = [
 ['collector','The Verb Collector',0,'Mémorise les formes irrégulières.'],
 ['forms','The Missing Forms',0,'Complète les trois colonnes.'],
 ['families','The Verb Families',0,'Repère les ressemblances.'],
 ['memory','The Irregular Memory',0,'Associe les cartes.'],
 ['ed','The ED Factory',1,'Fabrique les formes en -ed.'],
 ['sound','The Sound Detective',1,'Repère le son final de -ed.'],
 ['story','Complete the Story',2,'Raconte au Past simple.'],
 ['right','The Right Verb',2,'Choisis le verbe qui donne du sens.'],
 ['transform','The Sentence Transformer',2,'Transforme une phrase au passé.'],
 ['pastRepair','The Past Simple Repair Shop',2,'Repère puis répare une erreur.'],
 ['builder','The Perfect Builder',3,'Assemble l’auxiliaire et le participe.'],
 ['experience','Complete the Experience',3,'Relie une expérience au présent.'],
 ['time','The Time Detective',3,'Choisis le temps qui convient.'],
 ['magic','The Magic Words',3,'Place les marqueurs temporels.'],
 ['ever','Have You Ever…?',3,'Construis des questions et des négations.'],
 ['perfectRepair','The Perfect Repair Shop',3,'Repère puis répare une erreur.'],
 ['quick','The Quick Answer',2,'Réponds brièvement au Past simple ou au Present perfect.']
];
export const route = [
 ['Les indispensables',['collector','forms']],
 ['Les verbes réguliers',['ed','sound']],
 ['Les familles de verbes irréguliers',['families','forms']],
 ['Les trois formes',['collector','forms']],
 ['Le Past simple en contexte',['right','story']],
 ['Questions, négations et réponses brèves',['transform','pastRepair','quick']],
 ['Le Present perfect',['builder','experience','ever','perfectRepair','magic','quick']],
 ['Le grand défi du passé',['time','story','experience','quick']]
];
export const all = [...irregular,...regular];
const verb = Object.fromEntries(all.map(v=>[v.id,v]));
const forms = ['Base verbale','Past simple','Past participle','Traduction'];
const field = (label,valid,choices) => ({label,valid:Array.isArray(valid)?valid:[valid],...(choices?{choices}:{})});
const french = v => [v.fr,...v.fr.split(', ')];
const verbField = (v,i) => field(forms[i],i===3?french(v):v.forms[i]);
export const shuffle = array => {
 const copy=[...array];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
};
export const normalize = value => {
 let text=String(value??'').toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?;:]+/g,' ').trim().replace(/\s+/g,' ');
 for(const [contract,expanded] of [["didn't","did not"],["hasn't","has not"],["haven't","have not"],["wasn't","was not"],["weren't","were not"]])text=text.replace(new RegExp('\\b'+contract+'\\b','g'),expanded);
 return text.replace(/\b(i|we|you|they)'ve\b/g,'$1 have');
};
const choice = (label,valid,other) => field(label,valid,shuffle([Array.isArray(valid)?valid[0]:valid,...other.filter(x=>!(Array.isArray(valid)?valid:[valid]).some(y=>normalize(x)===normalize(y))) ]));
const triple = v => v.forms.map(f=>f[0]).join(' · ');
const spellingHints=['Écoute la base et ajoute la terminaison régulière.','Observe la dernière lettre de la base.','Observe les deux dernières lettres, surtout celle qui précède le y.','Observe la lettre placée devant le y.','Observe la syllabe accentuée et la consonne finale.','Certaines formes changent selon la variété d’anglais.'];
const negative={did:"didn't",was:"wasn't",were:"weren't",has:"hasn't",have:"haven't"};

function verbQuestions(id,config){
 const isRegular=['ed','sound'].includes(id);
 const pool=(isRegular?regular:irregular).filter(v=>isRegular?(!config.rules?.length||config.rules.includes(v.rule))&&(!config.exactRegular||config.verbs.includes(v.id)):(!config.verbs?.length||config.verbs.includes(v.id)));
 return pool.flatMap(v=>{
  const common={verb:v.id,explain:[triple(v),v.note].filter(Boolean).join(' · ')};
  if(id==='families'){
   const other=shuffle(families.filter((_,i)=>i!==v.family)).slice(0,3);
   const c=shuffle(irregular.filter(x=>x.family===v.family&&x.id!==v.id))[0];
   const distractors=shuffle(irregular.filter(x=>x.family!==v.family)).slice(0,3);
   return [
    {...common,prompt:'À quelle famille du carnet appartient ce verbe ?',source:triple(v),fields:[choice('Famille',families[v.family],other)],hint:'Observe les lettres et les sons qui changent entre les trois formes.',skill:'family'},
    {...common,prompt:'Quel verbe du carnet appartient à la même famille ?',source:triple(v),fields:[choice('Verbe',c.id,distractors.map(x=>x.id))],hint:'Compare les trois formes du modèle et rappelle-toi le classement du carnet.',skill:'family',explain:families[v.family]+' · '+triple(v)+' / '+triple(c)}
   ];
  }
  if(id==='sound')return [{...common,prompt:'Quel son entends-tu à la fin du verbe ?',source:v.forms[1][0],audio:v.forms[1][0],fields:[choice('Son final','/'+v.sound+'/', ['/t/','/d/','/ɪd/'])],hint:'Écoute le dernier son de la base. Après /t/ ou /d/, une syllabe s’ajoute.',explain:`${v.forms[1][0]} se termine par /${v.sound}/.`,skill:'sound'}];
  if(id==='ed')return (config.written?[0,1]:[0,1,2]).map(repair=>{
   const f=verbField(v,1);
   if(repair===2)return {...common,prompt:'Quelle transformation produit la forme régulière ?',source:v.id,fields:[choice('Règle',spelling[v.rule],shuffle(spelling.filter((_,i)=>i!==v.rule)).slice(0,3))],
    hint:spellingHints[v.rule],explain:`${v.id} → ${v.forms[1][0]}. ${spelling[v.rule]}.`,skill:'spelling'};
   const wrong=[v.id+'ed',v.id+'d',v.id+'eed'].find(x=>!f.valid.includes(x));
   return {...common,prompt:repair?'Corrige la forme de ce verbe régulier.':'Écris la forme au Past simple.',source:repair?wrong:v.id,fields:[config.written?f:choice(f.label,f.valid,[wrong,v.id+'s',v.id+'ing'])],hint:spellingHints[v.rule],explain:`${v.id} → ${f.valid.join(' / ')}. ${spelling[v.rule]}.`,skill:'spelling'};
  });
  if(id==='forms')return [[1,2],[0,1,2],[3],[2]].map(missing=>({...common,prompt:'Complète les colonnes manquantes.',source:[...v.forms.map(f=>f.join('/')),v.fr].map((x,i)=>missing.includes(i)?'___':x).join('  |  '),fields:missing.map(i=>verbField(v,i)),hint:'Rappelle-toi la famille du verbe, puis distingue les deuxième et troisième colonnes.',skill:'forms'}));
  return [[0,1],[3,1],[0,2],[1,0]].filter(([from])=>v.id!=='lay'||from!==1).map(([from,to])=>{
   const f=verbField(v,to);
   const source=from===3?v.fr+' · '+v.id[0]+'…':from===1?`${v.forms[from][0]} · ${v.fr}`:v.forms[from][0];
   const alternatives=[v.id+'ed',...v.forms.flat(),...shuffle(irregular.filter(o=>o.id!==v.id)).slice(0,4).map(o=>o.forms[to][0])];
   return {...common,prompt:`Retrouve la forme demandée · ${f.label}.`,source,fields:[config.written?f:choice(f.label,f.valid,[...new Set(alternatives)].filter(x=>!f.valid.includes(x)).slice(0,3))],hint:'Repense aux trois formes du verbe dans le carnet.',skill:to===2?'participle':to===0?'base':'irregular'};
  });
 });
}

function repairQuestions(id,config){
 return (id==='pastRepair'?[...pastRepair,...morePastRepair]:[...perfectRepair,...morePerfectRepair]).map(([source,bad,good,skill,explain,verb])=>{
  if(config.written)return {source,verb,prompt:'Réécris toute la phrase. Si elle est correcte, recopie-la.',skill,
   fields:[field('Phrase complète',bad?source.split(' ').map(word=>word.replace(new RegExp('^'+bad+'(?=[.,?!]|$)','i'),match=>match[0]===match[0].toUpperCase()?good[0].toUpperCase()+good.slice(1):good)).join(' '):source)],
   hint:'Vérifie le sujet, l’auxiliaire et la forme verbale.',explain};
  const words=[...new Set(source.toLowerCase().replace(/[.?!]/g,'').split(' '))];
  return {source,verb,prompt:'Repère le mot à corriger.',skill,hint:'Vérifie le sujet, l’auxiliaire et la forme verbale.',explain,
   fields:[choice('Mot à corriger',bad??'La phrase est correcte',['La phrase est correcte',...words])],
   follow:bad?{source,verb,prompt:`Écris la forme qui remplace « ${bad} ».`,fields:[field('Mot corrigé',good)],hint:'Vérifie la forme qui convient dans cette construction.',skill,explain}:null};
 });
}

const transformers = [
 ['She went to school yesterday.','Mets la phrase à la forme négative.',"She didn't go to school yesterday.",'base-did','Didn’t porte le passé. Go reste à la base verbale.'],
 ['They found the camera.','Transforme la phrase en question fermée.','Did they find the camera?','base-did','Did précède le sujet. Find reste à la base verbale.'],
 ['We didn’t meet at the station.','Mets la phrase à la forme affirmative.','We met at the station.','irregular','Sans did, le verbe porte le passé. Le prétérit de meet est met.'],
 ['They are tired.','Mets la phrase au Past simple.','They were tired.','be','Avec they, le prétérit de be est were.'],
 ['She was late.','Transforme la phrase en question fermée.','Was she late?','be','Place was devant le sujet. Be forme la question sans did.'],
 ['He has been to Japan.','Transforme la phrase en question fermée.','Has he been to Japan?','perfect-order','Place has avant le sujet, puis conserve le participe passé.'],
 ['They have checked the map.','Mets la phrase à la forme négative.',"They haven't checked the map.",'perfect-order','Place not après have, ou utilise haven’t. Le participe passé est conservé.'],
 ['You have visited Bern before.','Transforme en question en utilisant ever.','Have you ever visited Bern before?','perfect-order','Place have avant le sujet et ever avant le participe passé.'],
 ['She has gone to the pool.','Transforme en question fermée.','Has she gone to the pool?','perfect-order','Gone indique ici qu’elle est partie à la piscine.'],
 ['We have seen the film.','Mets la phrase à la forme négative.',"We haven't seen the film.",'perfect-order','Have not ou haven’t précède seen.'],
 ['They have finished the game.','Transforme en question fermée.','Have they finished the game?','perfect-order','Place have avant le sujet.']
];

export function questions(id, config={}){
 let items;
 if(['collector','forms','families','ed','sound'].includes(id))items=verbQuestions(id,config);
 else if(id==='story'||id==='experience'||id==='builder'){
  const isPast=id==='story';
  const groups=stories.filter(([,tense])=>(tense==='past')===isPast);
  const bank=config.story?groups.filter(([name])=>name===config.story).flatMap(([name,,lines])=>lines.map((row,i)=>[...row.slice(0,4),...Array(Math.max(0,4-row.length)).fill(undefined),name,i])):
   isPast?[...past,...morePast]:[...perfect,...morePerfect];
  items=bank.filter(([base,,,override])=>{
   const v=verb[base];
   if(!v&&!override)return false;
   return (!v||!config.verbs||!('family' in v)||config.verbs.includes(base))&&(!config.type||config.type==='mixte'||Boolean(v&&'family' in v)===(config.type==='irréguliers'));
  }).map(([base,source,aux,override,story,order])=>{
   const v=verb[base];
   const accepted=override?[override]:isPast&&base==='be'?[aux]:v.forms[isPast?1:2];
   const part=isPast?'Past simple':'Participe passé';
   const response=id==='builder'?[field('Auxiliaire',aux),field(part,accepted)]:[field(isPast?part:'Auxiliaire + participe passé',isPast?accepted:accepted.map(x=>aux+' '+x))];
   if(config.format==='choice'||config.format==='mixed'&&order===undefined&&source.length%2===0){
    for(const [index,f] of response.entries()){
     const candidates=id==='builder'?(index===0?[aux==='has'?'have':'has','had','did']:[base,v?.forms[1][0],base+'ed',base+'ing',base+'s']):isPast?[base,v?.forms[2][0],base+'ed','did '+base,'has '+base]:[aux+' '+base,aux+' '+(v?.forms[1][0]??base), (aux==='has'?'have':'has')+' '+accepted[0], 'did '+base, 'had '+accepted[0]];
     const alternatives=[...new Set(candidates.filter(x=>x&&!f.valid.includes(x)))].slice(0,3);
     response[index]=choice(f.label,f.valid,alternatives);
    }
   }
   const completed=source.replace('___',(isPast?'':aux+' ')+accepted[0]);
   return {source,verb:base,story,order,completed,prompt:`Complète au ${isPast?'Past simple':'Present perfect'} (${base}).`,fields:response,
    hint:isPast?(base==='be'?'Identifie le sujet avant de choisir la forme de be.':'Repère le sujet et rappelle-toi la forme que prend ce verbe au passé.'):'Accorde have ou has avec le sujet, puis utilise le participe passé.',
    explain:`${completed} ${isPast?'Le récit est ancré dans le passé.':'Le contexte relie le passé au présent. Après '+aux+', utilise le participe passé.'}${v?' '+triple(v)+'.':''}`,skill:isPast?(base==='be'?'be':'past-context'):id==='builder'?'perfect-builder':'perfect-context'};
  });
 }else if(id==='right')items=[...right,...advancedRight].filter(row=>!config.rightLevel||Number(row[6]??1)===Number(config.rightLevel)).map(([source,yes,...no])=>({source,prompt:'Quel verbe donne du sens à la phrase ?',fields:[choice('Verbe',yes,no.slice(0,3))],words:no[3],hint:'Relis les mots autour du blanc. Quelle action est possible dans ce contexte ?',explain:source.replace('___',yes),skill:'meaning'}));
 else if(id==='time'||id==='magic')items=(id==='time'?[...compare,...moreCompare]:magic).map(([source,yes,...no])=>({source,prompt:id==='time'?'Choisis le temps qui convient à la situation.':'Complète avec le marqueur qui convient.',fields:[id==='magic'&&config.written?field('Marqueur',yes):choice('Réponse',yes,no)],hint:id==='time'?'Cherche si le contexte situe l’action dans une période terminée ou la relie au présent.':'Repère un point de départ, une durée ou un indice sur le moment de l’action.',explain:source.replace('___',yes),skill:id==='magic'?'marker':'tense',timeline:id==='time'}));
 else if(id==='pastRepair'||id==='perfectRepair')items=repairQuestions(id,config);
 else if(id==='transform'||id==='ever')items=transformers.filter((_,i)=>id==='transform'?i<5:i>=5).map(([source,prompt,expected,skill,explain],i)=>({source,prompt,fields:[field('Phrase complète',expected)],tokens:id==='ever'&&!config.written&&i%2===0?shuffle(expected.split(' ')):null,hint:skill==='be'?'Regarde si be doit changer de place ou de forme.':'Repère le sujet, puis place l’auxiliaire et le verbe principal.',explain,skill}));
 else if(id==='quick')items=(config.interview?interviewGroups.find(g=>g.name===config.interview)?.items??[]:[...interviews,...interviewGroups.flatMap(g=>g.items)]).filter(x=>!config.tense||(config.tense==='perfect')===['have','has'].includes(x[3])).map(([context,source,pronoun,aux,yes,interviewName],index)=>{
  const expected=yes?`Yes, ${pronoun} ${aux}.`:`No, ${pronoun} ${negative[aux]}.`;
  const otherPronoun=pronoun==='they'?'she':'they';
  const other=[yes?`Yes, ${otherPronoun} ${aux}.`:`No, ${otherPronoun} ${negative[aux]}.`,yes?`Yes, ${pronoun} can.`:`No, ${pronoun} can't.`,yes?`No, ${pronoun} ${negative[aux]}.`:`Yes, ${pronoun} ${aux}.`];
  if(config.quick==='guided'){
   const expectedAux=yes?aux:negative[aux];
   const pronouns=['I','you','he','she','it','we','they'];
   return {context,source,prompt:`Complète la réponse brève · ${yes?'Yes':'No'}, ___ ___.`,fields:[
    choice('Pronom',pronoun,shuffle(pronouns.filter(p=>p!==pronoun)).slice(0,3)),
    choice('Auxiliaire',expectedAux,shuffle(['did','was','were','has','have'].map(a=>yes?a:negative[a]).filter(a=>a!==expectedAux)).slice(0,3))
   ],hint:'Retrouve la personne qui répond et l’auxiliaire de la question.',skill:'short',explain:expected};
  }
  const interview=!config.quick||config.quick==='interview';
  const scene=interview?context:pronoun==='I'?'Réponds pour toi seul.':pronoun==='we'?'Réponds pour ton groupe.':'';
  return {context:scene,interview:interviewName,source,prompt:interview?'Donne la réponse brève d’après la situation.':`Donne la réponse brève ${yes?'affirmative':'négative'}.`,fields:[config.written||config.quick==='written'||config.interview&&index%2===1?field('Réponse brève',expected):choice('Réponse brève',expected,other)],hint:'Repère à qui la question s’adresse et reprends son auxiliaire.',skill:'short',explain:`Dans ce contexte, réponds avec ${pronoun} et l’auxiliaire ${aux}. ${expected}`};
 });
 else items=[];
 return items.map(q=>{
  const question={...Object.fromEntries(Object.entries(q).filter(([,value])=>value!==undefined)),id:`${id}:${q.source}:${q.prompt}:${q.fields.map(f=>f.label).join(',')}`,activity:id};
  const words=q.words||lexicalHelp([q.source,q.context].filter(Boolean).join(' '));
  if(words)question.words=words;
  if(q.follow)question.follow={...Object.fromEntries(Object.entries(q.follow).filter(([,value])=>value!==undefined)),id:question.id+':correction',activity:id};
  return question;
 });
}

export function series(ids,size,config={}){
 if(config.story||config.interview)return questions(ids[0],config);
 const pools=ids.map(id=>shuffle(questions(id,config)));
 const sequence=[], seen=new Set();
 while(sequence.length<size&&pools.some(pool=>pool.length)){
  for(const pool of pools){
   if(sequence.length>=size)break;
   while(pool.length){
    const q=pool.pop();
    if(seen.has(q.source))continue;
    seen.add(q.source);sequence.push(q);break;
   }
  }
 }
 return sequence;
}
export const expected=q=>q.fields.map(f=>f.valid[0]).join(' · ');
export function grade(q,answer){
 const correct=q.fields.map((f,i)=>f.valid.some(x=>normalize(answer[i])===normalize(x)));
 const ok=correct.every(Boolean);
 if(ok)return {ok,correct,issues:[]};
 let issues=[q.skill];
 if(q.skill==='forms'){
  const formSkills={'Past simple':'irregular','Past participle':'participle','Base verbale':'base'};
  issues=correct.flatMap((c,i)=>c?[]:[formSkills[q.fields[i].label]??'forms']);
 }
 if(q.skill==='perfect-context'){
  const [aux,...rest]=normalize(answer[0]).split(' ');
  const accepted=q.fields[0].valid.map(x=>normalize(x).split(' '));
  if(['have','has'].includes(aux)&&rest.length){
   issues=[];
   if(aux!==accepted[0][0])issues.push('aux');
   if(!accepted.some(x=>x.slice(1).join(' ')===rest.join(' ')))issues.push('participle');
  }
 }
 if(q.skill==='perfect-builder')issues=correct.flatMap((c,i)=>c?[]:[i?'participle':'aux']);
 if(q.skill==='short'&&q.fields.length===2)issues=correct.flatMap((c,i)=>c?[]:[i?'short-aux':'short-pronoun']);
 if(q.skill==='short'&&q.fields.length===1){
  const parts=normalize(answer[0]).split(' '), target=normalize(expected(q)).split(' ');
  if(parts.length>=3&&/^(yes|no)$/.test(parts[0])){
   issues=[];
   if(parts[1]!==target[1])issues.push('short-pronoun');
   if(parts[2]!==target[2])issues.push('short-aux');
   if(parts[0]!==target[0]||parts.includes('not')!==target.includes('not'))issues.push('short-polarity');
   if(!issues.length)issues=['short'];
  }
 }
 return {ok,correct,issues};
}

export function deck(size,mode,selection=irregular.map(v=>v.id)){
 const indices=mode==='triple'?[0,1,2]:mode==='translation'?[3,0]:mode==='participle'?[0,2]:mode==='past-participle'?[1,2]:[0,1];
 const chosen=[], keys=new Set();
 for(const item of shuffle(irregular.filter(v=>selection.includes(v.id)))){
  const labels=indices.map(i=>i===3?item.fr:item.forms[i][0]);
  if(labels.some((label,i)=>keys.has(indices[i]+':'+label)))continue;
  chosen.push(...labels.map((text,i)=>({id:item.id+':'+indices[i],verb:item.id,text,label:forms[indices[i]]})));
  labels.forEach((label,i)=>keys.add(indices[i]+':'+label));
  if(chosen.length===size*indices.length)break;
 }
 return shuffle(chosen);
}
