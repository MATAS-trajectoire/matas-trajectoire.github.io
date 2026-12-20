import {corpus,lookup,functions,contrasts,levelFocus,introduced,surface} from './corpus.mjs';
import {moves,transformations,cap} from './transformations.mjs';
export const activities = {
 detective:['Le détective de la phrase','Repère les groupes et leurs limites.'],
 tri:['Le centre de tri des fonctions','Identifie le rôle du groupe en gras.'],
 cameleon:['Le caméléon syntaxique','Suis un même groupe dans deux phrases.'],
 laboratoire:['Le laboratoire des manipulations','Déplace, enlève ou remplace les groupes.'],
 batisseur:['Le bâtisseur de phrases','Assemble les groupes, puis rédige.'],
 analyseur:['L’analyseur de phrases','Explore la phrase et les groupes qu’elle contient.'],
};
export const tags = Object.keys(functions);
export const name = key=>functions[key]?.[0]??moves[key]?.[0]??key;
export const normalize = s=>String(s).normalize('NFC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/\s+([,.!?])/g,'$1').trim().replace(/[.!?]+$/,'');
export function shuffle(items,random=Math.random){
  const out=[...items];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
const single=(base,options,answer)=>({...base,kind:'single',options,answer});
const choices=(role,level,other)=>Object.keys(functions).filter((r,i)=>i<6&&(introduced[i]<=level||r===role||r===other)).map(r=>[r,name(r)]);
const support=(role)=>functions[role]?.[2]??'Relis la consigne et regarde quels éléments doivent changer.';
const option=(base,i)=>({id:base+':'+i});
function explainFunction(p,g){
 const text='« '+surface(p,g)+' »';
 const verb=surface(p,p.groups[p.verbs[0]]);
 const m=transformations.find(x=>x.p===p.id&&x.g===g.id);
 const roles={
  s:text+' commande l’accord de « '+verb+' ».',
  d:text+' complète directement « '+verb+' ».',
  i:text+' dépend de la construction de « '+verb+' ».',
  p:text+' précise les circonstances de la phrase.',
  a:text+' décrit ou identifie le sujet par l’intermédiaire de « '+verb+' ».',
  n:text+' précise un nom à l’intérieur du groupe « '+(g.parent!==null?surface(p,p.groups[g.parent]):'dans la phrase')+' ».',
 };
 return (roles[g.role]??functions[g.role][1])+' '+(m?'Observe la transformation · '+m.answer:functions[g.role][3]);
}
const functionTask=(p,g,level,other)=>single({
 id:p.id+':fonction:'+g.id,p:p.id,group:g.id,skill:g.role,hint:support(g.role),
 prompt:'Quelle est la fonction du groupe en gras ?',
 explanation:explainFunction(p,g),
},choices(g.role,level,other),g.role);
function selectTask(p,role,blocks,group){
 const groups = group ? [group] : p.groups.filter(g=>g.role===role);
 const answer = blocks?groups.map(g=>g.id):[...new Set(groups.flatMap(g=>g.words))];
 return {id:p.id+':repere:'+role+':'+blocks,p:p.id,kind:blocks?'blocks':'words',skill:role,
  prompt:role==='v'?'Sélectionne toute la forme verbale conjuguée.':role==='g'?'Sélectionne tous les mots du groupe sujet.':groups.length>1?'Sélectionne tous les groupes qui ont cette fonction · '+name(role)+'.':'Sélectionne le groupe qui a cette fonction · '+name(role)+'.',
  options:(blocks?p.groups.filter(g=>g.parent===null).map(g=>[g.id,surface(p,g)]):p.words.map(w=>[w.id,w.text])),
  answer,hint:support(role),explanation:groups.map(g=>'« '+surface(p,g)+' »').join(' et ')+' · '+functions[role][1],
 };
}
function manipulation(m){
 const p=lookup[m.p],g=p.groups[m.g],skill=m.type==='object'?g.role:m.type==='front'||m.type==='remove'?'p':'s';
 const base={id:m.id,p:m.p,group:m.g,skill,move:m.type,prompt:moves[m.type][0],
 hint:m.type==='object'?'Cherche un pronom qui reprend exactement le groupe en gras. Observe sa position.':m.type==='agreement'?'Cherche la forme du verbe qui convient avec ils ou elles.':moves[m.type][1],
 explanation:m.answer+' '+moves[m.type][1],displayAnswer:m.answer};
 if(m.type==='remove')return {...base,group:null,kind:'blocks',options:m.parts.map((v,i)=>[i,v]),answer:[m.remove],prompt:'Supprime « '+surface(p,g)+' » en touchant son bloc.',preview:'remove'};
 if(m.order)return {...base,kind:'order',options:m.parts.map((v,i)=>[i,v]),answer:m.order};
 return {...base,kind:'write',answer:[m.answer]};
}
const buildSentences=corpus.filter(p=>p.id.startsWith('p')&&p.level>=2&&p.groups.every(g=>g.parent===null)&&p.groups[0].role!=='i'&&p.groups[1]?.role==='v'&&p.groups.length>=3).slice(0,48);
const verbClues = {
 roule:'rouler', 's’envolent':'s’envoler', progresse:'progresser', redémarre:'redémarrer',
 tremble:'trembler', hésite:'hésiter', patientent:'patienter', vibre:'vibrer', glisse:'glisser',
 's’éteignent':'s’éteindre', aboie:'aboyer', applaudit:'applaudir', sourit:'sourire',
 avancent:'avancer', grince:'grincer', discutent:'discuter', répète:'répéter', approche:'approcher',
 tombent:'tomber', 'se sont retrouvées':'se retrouver', 'a sursauté':'sursauter', 'est repartie':'repartir',
 'se saluent':'se saluer', craque:'craquer', grincent:'grincer', moutonnent:'moutonner',
 cogne:'cogner', fond:'fondre', grandissent:'grandir',
};
const pastClues = new Set(['se sont retrouvées','a sursauté','est repartie']);

export function ultimateBuilderClues(q){
 const options=q.options;
 if(options.length===2){
  const [[,subject],[,verb]]=options;
  return {subject,infinitive:verbClues[verb],tense:pastClues.has(verb)?'passé composé':'présent'};
 }
 // Seed the display order from the existing task ID so old and new saves need no changes.
 let seed=0;
 for(const char of q.id)seed=(Math.imul(seed,31)+char.codePointAt(0))>>>0;
 const cards=shuffle(options,()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/2**32;
 });
 if(cards.every((card,i)=>card===options[i])||cards.every((card,i)=>card===options[options.length-1-i])){
  return {cards:[...options.slice(1),options[0]]};
 }
 return {cards};
}

const pluralBuilderVerbs = new Set(['s’envolent','patientent','s’éteignent','avancent','discutent',
 'tombent','se saluent','grincent','moutonnent','grandissent','se sont retrouvées']);

export function ultimateBuilderPrompt(q){
 if(q.options?.length!==2)return q.prompt;
 const {tense}=ultimateBuilderClues(q);
 return 'Écris la phrase en conjuguant le verbe au '+tense+'.';
}

export function ultimateBuilderFeedback(q,answer){
 if(q.options?.length!==2)return '';
 const {subject,infinitive,tense}=ultimateBuilderClues(q);
 if(!infinitive||normalize(answer)!==normalize(subject+' '+infinitive))return '';
 const verb=q.options[1][1];
 const number=pluralBuilderVerbs.has(verb)?'pluriel':'singulier';
 return '« '+subject+' » est à la 3e personne du '+number+'. Au '+tense+', écris « '+verb+' » à la place de l’infinitif « '+infinitive+' ».';
}

function build(p,variant){
 const base={id:p.id+':build:'+variant,skill:'construction',tracks:p.groups.filter(g=>g.role!=='v').map(g=>g.role),hint:'Vérifie dans quel ordre les groupes sont demandés. Relis la phrase à voix basse.',explanation:'Une construction possible · '+p.text,displayAnswer:p.text,prompt:'Assemble les groupes dans cet ordre.'};
 const structure=p.groups.map(g=>g.role==='v'?'verbe':name(g.role)).join(' + ');
 if(variant==='manual')return {...base,kind:'manual',prompt:'Rédige une phrase avec la structure indiquée.',structure};
 if(variant==='write')return {...base,kind:'write',prompt:'Récris la phrase avec les groupes dans l’ordre demandé.',structure,options:p.groups.map(g=>[g.id,surface(p,g)]),answer:[p.text]};
 return {...base,kind:'order',structure,options:p.groups.map(g=>[g.id,surface(p,g)]),answer:p.groups.map(g=>g.id)};
}
const append=(id,activity,level,steps,compare=null)=>({id,activity,level,steps,compare});
export function catalog(activity,level,blind=false,filter=[]){
 const suitable=corpus.filter(p=>p.level<=level);
 const match=t=>!filter.length||t.steps.some(q=>filter.includes(q.skill)||q.tracks?.some(r=>filter.includes(r))||(q.move&&filter.includes(q.move)));
 if(activity==='detective')return suitable.flatMap(p=>{
 const roles=[...new Set(p.groups.map(g=>g.role)),'g'].filter(r=>r!=='g'||p.groups.some(g=>g.role==='s'&&g.words.length>1));
 return roles.map(r=>{
  const g=r==='g'?p.groups.find(g=>g.role==='s'):null;
  const t=selectTask(p,r,level===1&&!blind&&r!=='g'&&r!=='v',g);
  return append(t.id,activity,p.level,[t]);
 });
 }).filter(match);
 if(activity==='tri')return suitable.flatMap(p=>p.groups.filter(g=>g.role!=='v').map(g=>{
  const t=functionTask(p,g,Math.max(level,2));
  if(level===1){ t.options=[['s','Sujet'],['v','Verbe conjugué']]; }
  return append(t.id,activity,p.level,[t]);
 })).filter(match);
 if(activity==='cameleon')return contrasts.flatMap(([a,r1,b,r2],i)=>{
  const first=lookup[a], second=lookup[b], min=Math.max(first.level,second.level);
  if(min>level)return [];
  const g1=first.groups.find(g=>g.role===r1),g2=second.groups.find(g=>g.role===r2);
  const steps=[functionTask(first,g1,level,r2),functionTask(second,g2,level,r1)];
  const m=transformations.find(t=>(t.p===a&&t.g===g1.id)||(t.p===b&&t.g===g2.id));
  if(m)steps.push(manipulation(m));
  else {
    const role=r1;
    const examples={s:'Remplacer le groupe entier par il, elle, ils ou elles et vérifier l’accord.',i:'Vérifier la construction du verbe avec sa préposition et essayer un pronom adapté.',a:'Vérifier si le groupe décrit ou identifie le sujet via le verbe.',n:'Vérifier si le groupe reste attaché au nom quand on déplace le groupe nominal.'};
    const candidates=Object.entries(examples).map(([k,v])=>[k,v]);
    steps.push(single({id:'contraste-'+i+'-preuve',p:a,group:g1.id,skill:'g',prompt:'Quelle manipulation ou observation aide à justifier le rôle du groupe en gras ?',hint:'Regarde avec quel autre élément ce groupe fonctionne.',explanation:examples[role]},candidates,role));
  }
  return [append('cam-'+i,activity,min,steps,[[a,g1.id],[b,g2.id]])];
 }).filter(match);
 if(activity==='laboratoire')return transformations.filter(m=>lookup[m.p].level<=level).map(m=>append(m.id,activity,lookup[m.p].level,[manipulation(m)])).filter(match);
 if(activity==='batisseur'){
  const candidates=level===1?corpus.filter(p=>p.level===1&&p.groups.length===2):buildSentences.filter(p=>p.level<=level);
  const tasks=candidates.map((p,i)=>{
   const variant=blind?'write':level===6&&i%4===0?'manual':level>=4&&i%3===0?'write':'order';
   return append(p.id+':build',activity,p.level,[build(p,variant)]);
  });
  if(level>=2&&!blind){
   const p=lookup['p2-7'];
   tasks.push(append('build-complete',activity,2,[single({id:'build-complete',p:null,quote:'Le jardinier arrose…',skill:'d',prompt:'Complète cette phrase avec un CVD.',hint:support('d'),explanation:'« Les fleurs » complète directement « arrose ». La phrase devient « Le jardinier arrose les fleurs. »'},[['a','les fleurs'],['b','tôt le matin'],['c','avec un arrosoir']],'a')]));
  }
  return tasks.filter(match);
 }
 if(activity==='analyseur')return suitable.map(p=>{
  const subject=p.groups.find(g=>g.role==='s');
  const steps=[selectTask(p,'v',false),selectTask(p,'g',false,subject)];
  steps.push(...p.groups.filter(g=>g.role!=='v'&&(level>1||g.role==='s')).map(g=>{
   const q=functionTask(p,g,Math.max(level,2));
   if(g.parent!==null)q.prompt='Quelle est la fonction de ce groupe à l’intérieur du groupe nominal ?';
   return q;
  }));
  const m=transformations.find(m=>m.p===p.id);
  if(m)steps.push(manipulation(m));
  else steps.push(single({id:p.id+':justifie',p:p.id,group:subject.id,skill:'s',prompt:'Comment peux-tu vérifier le lien entre le sujet et le verbe ?',hint:support('s'),explanation:functions.s[3]},[['s','Changer le nombre du sujet et observer l’accord du verbe.'],['p','Déplacer un complément de phrase.'],['d','Remplacer un complément du verbe par un pronom.']],'s'));
  return append('analyse-'+p.id,activity,p.level,steps);
 }).filter(match);
 return [];
}

const normalAnswer=(values,answer)=>values.some(v=>normalize(v)===normalize(answer));
export function grade(q,answer){
 if(q.kind==='manual')return {status:'manual',ok:false,problems:[]};
 const selected=Array.isArray(answer)?answer:[];
 const ok=q.kind==='single'?answer===q.answer:q.kind==='write'?normalAnswer(q.answer,answer):
  selected.length===q.answer.length&&(q.kind==='order'?q.answer.every((id,i)=>id===selected[i]):q.answer.every(id=>selected.includes(id)));
 if(ok)return {ok,problems:[]};
 let types=[];
 if(q.kind==='single'&&tags.includes(q.answer)&&tags.includes(answer)){
  types=[{type:'confusion',other:answer}];
 }else if(!q.move&&(q.kind==='words'||q.kind==='blocks')){
  if(q.answer.some(x=>!selected.includes(x)))types.push({type:'missing'});
  if(selected.some(x=>!q.answer.includes(x)))types.push({type:'extra'});
 } else types=[{type:q.move?'move':'skill'}];
 return {ok,problems:types.map(d=>({ ...d,skill:q.skill,move:q.move,key:[q.skill,d.type,d.other??q.move??''].join('|')}))};
}
export function answerText(q,a){
 if(Array.isArray(a))return a.map(id=>q.options?.find(item=>item[0]===id)?.[1]??id).join(q.kind==='order'?' ':' · ');
 return q.options?.find(item=>item[0]===a)?.[1]??String(a??'');
}
export const correction=q=>q.displayAnswer??answerText(q,q.kind==='write'?q.answer[0]:q.answer);
const classExamples=[['Le petit chien poursuit le chat.','Le petit chien','Groupe nominal','Sujet','s'],
 ['Nora prépare son sac.','son sac','Groupe nominal','CVD','d'],
 ['Elle téléphone à sa sœur.','à sa sœur','Groupe prépositionnel','CVI','i']];
function classTask(i){
 const [quote,group,category,role,key]=classExamples[i];
 const q=single({id:'classe-fonction-'+i,quote,skill:'c',prompt:'Quelle proposition distingue la classe et la fonction de « '+group+' » ?',hint:support('c'),
 explanation:category+' indique la classe. '+role+' précise le rôle du groupe.'},[['ok',category+' : classe. '+role+' : fonction.'],['swap',role+' : classe. '+category+' : fonction.'],['both',category+' et '+role+' désignent deux fonctions.']],'ok');
 return append(i===0?'classe-fonction':q.id,'tri',5,[q]);
}
export function createSeries({mode,activity,level,filter=[],random=Math.random}){
 const blind=['diagnostic','ultime','verify'].includes(mode);
 if(mode==='diagnostic'){
  const skills=['v','s','g','d','i','p','a','n'];
  const tasks=skills.flatMap(skill=>shuffle(catalog(['v','g'].includes(skill)?'detective':'tri',5,true,[skill]),random).filter(t=>t.steps[0].skill===skill).slice(0,2));
  const manip=shuffle(catalog('laboratoire',5,true),random).slice(0,3);
  return shuffle([...tasks,...manip,classTask(0)],random);
 }
 if(mode==='parcours'){
  return levelFocus[level-1].flatMap(skill=>{
   if(skill==='c')return createSeries({mode:'diagnostic',random}).filter(t=>t.id==='classe-fonction');
   const type=['v','g'].includes(skill)?'detective':'tri';
   return shuffle(catalog(type,level,false,[skill]),random).slice(0,level<=5?2:1);
  }).concat(level>=5?[...shuffle(catalog('analyseur',level),random).filter(t=>t.level===level||t.level===5).slice(0,1),...(level===6?shuffle(catalog('batisseur',6),random).filter(t=>t.steps[0].kind==='order').slice(0,1):[])]:shuffle(catalog('laboratoire',level),random).filter(t=>levelFocus[level-1].some(s=>t.steps[0].skill===s)).slice(0,2));
 }
 const pool=catalog(activity,level,blind,filter);
 return shuffle(pool,random).slice(0,5);
}
export function difficultyLabel(d){
 if(d.type==='confusion')return 'Je confonds '+name(d.skill)+' et '+name(d.other)+'.';
 if(d.type==='missing')return 'J’oublie une partie du groupe · '+name(d.skill)+'.';
 if(d.type==='extra')return 'Je sélectionne des mots en dehors du groupe · '+name(d.skill)+'.';
 if(d.move)return moves[d.move][0].replace(/\.$/,'')+' · à revoir';
 return (d.skill==='construction'?'Construire une phrase dans l’ordre demandé':name(d.skill))+' · à revoir';
}
export function reviewPool(d) {
 if(d.move)return catalog('laboratoire',6,true,[d.move]).filter(t=>t.steps[0].move===d.move);
 if(d.skill==='construction')return catalog('batisseur',6,true).filter(t=>t.steps[0].kind==='write');
 if(d.skill==='c')return classExamples.map((_,i)=>classTask(i));
 if(d.type==='confusion')return catalog('tri',6,true,[d.skill]).filter(t=>t.steps[0].skill===d.skill).map(t=>{
  const q=t.steps[0];
  return {...t,steps:[{...q,options:[[d.skill,name(d.skill)],[d.other,name(d.other)]]}]};
 });
 return catalog('detective',6,true,[d.skill]);
}
