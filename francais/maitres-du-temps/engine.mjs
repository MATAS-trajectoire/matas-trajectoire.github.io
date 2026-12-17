import {bank} from './forms.mjs';

export const modes = [
 ['Indicatif','Présent','Imparfait','Passé simple','Futur simple','Passé composé','Plus-que-parfait','Passé antérieur','Futur antérieur'],
 ['Conditionnel','Présent','Passé'],['Subjonctif','Présent','Passé'],
 ['Impératif','Présent'],['Participe','Présent','Passé']
];
export const times = modes.flatMap(([mode,...names])=>names.map(name=>({mode,name})));
export const persons=['Je','Tu','Il / Elle / On','Nous','Vous','Ils / Elles'];
const subjects=['je','tu','il','nous','vous','ils'];
const genders=['Masculin singulier','Féminin singulier','Masculin pluriel','Féminin pluriel'];
export const activities = [
 ['detective','Le détective du temps','Reconnais le temps d’une forme verbale.'],
 ['mechanic','Le mécanicien des verbes','Repère la forme correctement conjuguée.'],
 ['write','Le maître de la conjugaison','Écris la forme demandée.'],
 ['portal','Le portail temporel','Choisis la bonne forme parmi plusieurs temps.'],
 ['memo','Le Mémo des temps','Associe les consignes et les formes.'],
 ['machine','La machine à remonter le temps','Change le temps du verbe dans une phrase.'],
 ['identity','La carte d’identité du verbe','Identifie le verbe, son mode, son temps et sa personne.'],
 ['puzzle','Le puzzle des temps composés','Assemble l’auxiliaire et le participe passé.'],
 ['repair','Le réparateur du temps','Corrige le verbe dans une phrase.']
];
export const route = ['detective','mechanic','portal','memo','puzzle','identity','machine','repair','write'];
export const compound = new Map([[4,0],[5,1],[6,2],[7,3],[9,8],[11,10]]);
export const shuffle = values => {
 const copy=[...values];
 for(let i=copy.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
};
export const normalize = value => String(value).normalize('NFC').toLowerCase()
 .replace(/[’‘]/g,"'").trim().replace(/[.!?]+$/,'').trim()
 .replace(/\s+/g,' ').replace(/\s*([-'])\s*/g,'$1');
const unique = values => [...new Set(values)];
const elidable = text => /^[aeiouyàâéèêëîïôùûüœ]/i.test(text);
const friendly = text => text.replaceAll("'",'’');
export const temporalLabel = t => times[t].mode+' · '+times[t].name;
export function personLabel(row){
 if(row.t===14)return genders[row.p];
 if(row.t===13)return 'Sans personne';
 if(row.t===12)return ['','2ᵉ du singulier','','1ʳᵉ du pluriel','2ᵉ du pluriel'][row.p];
 return row.female ? (row.p===2?'Elle':row.p===5?'Elles':subjects[row.p]+' (féminin)') :
  (needsAgreement(row)?subjects[row.p]+' ('+(row.p<3?'masculin singulier':'masculin pluriel')+')':subjects[row.p]);
}
const needsAgreement = r => compound.has(r.t)&&bank[r.v].aux==='être';
const usesSubject = r => r.t<12;
export function subject(r,value=r.forms[0]){
 if(!usesSubject(r))return '';
 const pronoun=r.female&&r.p===2?'elle':r.female&&r.p===5?'elles':subjects[r.p];
 return pronoun==='je'&&elidable(value)?"j'":pronoun;
}
export function display(r,value=r.forms[0]){
 const pronoun=subject(r,value);
 const full=pronoun?(pronoun.endsWith("'")?pronoun:pronoun+' ')+value:value;
 const text=r.t===10||r.t===11?(elidable(full)?"qu'":"que ")+full:full;
 return friendly(text);
}
export const descriptor = row => [row.v,temporalLabel(row.t),personLabel(row)].join(' · ');
const normalizeParts = list => normalize(list.join(' '));
const genderForm=(base,i)=>base==='mort'?['mort','morte','morts','mortes'][i]:
 (base.endsWith('e')?base:base+'e')+(i===3?'s':'');
function rows(config) {
 return config.verbs.flatMap(v=>config.times.flatMap(t=>(bank[v]?.forms[t]??[]).flatMap((forms,p)=>{
  if(!forms.length||(t<13&&!config.people.includes(p)))return [];
  const r={v,t,p,forms};
  if(!needsAgreement(r))return [r];
  const base=bank[v].forms[14][0][0];
  const feminine=bank[v].forms[14][p<3?1:3]?.[0]??genderForm(base,p<3?1:3);
  return [r,{...r,female:true,forms:forms.map(f=>f.slice(0,f.lastIndexOf(' ')+1)+feminine)}];
 })));
}
const contexts={
 être:'en bonne santé', avoir:'une idée', faire:'un dessin', dire:'la vérité', aller:'au stade',
 voir:'la montagne', savoir:'la réponse', prendre:'le bus', mettre:'la table', venir:'au rendez-vous',
 rendre:'les livres', répondre:'à la question', attendre:'le prochain train', descendre:'du bus',
 sentir:'une odeur de fumée', sortir:'du bâtiment', partir:'pour Lausanne', écrire:'un message',
 commencer:'le travail', avancer:'vers la sortie', ouvrir:'la fenêtre', lire:'un roman', acheter:'un billet',
 'se laver':'à la maison', recevoir:'un message', finir:'le travail', courir:'dans le parc', manger:'une pomme',
 dormir:'chez des amis', conduire:'avec prudence', payer:'le billet', "s'asseoir":'près de la fenêtre',
 battre:'le record', boire:'un verre d’eau', conclure:'un accord', créer:'une affiche', fuir:'la fumée'
};
const contextualTimes=[0,1,2,3,4];
const sentence=(r,value)=>display(r,value)+' '+contexts[r.v]+'.';
const simpleEndings=['e','es','ent','ais','ait','èrent','irent','ut','it','ons','ez','a'];
function competingForms(r){
 return bank[r.v].forms.flatMap((slots,t)=>(t===r.t||(t>=13)!==(r.t>=13))?[]:
  (slots[r.p]??[]).map(form=>({t,form})));
}
function wrongForms(r){
 const value=r.forms[0];
 if(compound.has(r.t)){
  const parts=value.split(' '), last=parts.at(-1), auxiliary=parts.at(-2);
  const stem=parts.slice(0,-2).join(' ');
  const other=bank[bank[r.v].aux==='être'?'avoir':'être'].forms[compound.get(r.t)][r.p]?.[0];
  const changes=[...unique([other,...[0,1,2,3,8,10].map(t=>bank[bank[r.v].aux].forms[t][r.p]?.[0])]).filter(a=>a&&a!==auxiliary)
   .map(a=>[stem,a,last].filter(Boolean).join(' ')),
   ...[r.v.replace(/^s['e] ?/,''),last+'s',last+'e'].map(pp=>[stem,auxiliary,pp].filter(Boolean).join(' '))];
  return unique(changes).filter(a=>!r.forms.includes(a));
 }
 const prefix=value.slice(0,value.lastIndexOf(' ')+1);
 const word=value.slice(prefix.length);
 const suffix=word.includes('-')?word.slice(word.indexOf('-')):'';
 const core=word.replace(/-.+$/,'');
 const stem=core.replace(/(issaient|aient|èrent|irent|ions|aient|ais|ait|ons|ez|ent|es|[eastsxiu])$/,'');
 const mechanical=[...simpleEndings.map(end=>prefix+stem+end+suffix),
  ...simpleEndings.map(end=>prefix+r.v.replace(/(er|ir|re)$/,'')+end+suffix)];
 return unique(mechanical).filter(a=>!r.forms.includes(a)&&a.length>1);
}
function exercise(r,type){
 const alternatives=competingForms(r);
 const target=display(r);
 const targetForms=r.forms.map(f=>display(r,f));
 const accepted=new Set(r.forms.map(normalize));
 const alternateDisplays=unique(alternatives.filter(({form})=>!accepted.has(normalize(form))).map(({form})=>display(r,form)));
 const q={...r,type,target,steps:[]};
 if(type==='memo')return q;
 if(type==='detective'||type==='portal'){
  if(type==='detective'&&alternatives.some(({form})=>accepted.has(normalize(form))))return null;
  if(alternateDisplays.length<3)return null;
  q.steps.push({prompt:type==='detective'?'Quelle forme correspond au temps demandé ?':'Choisis la forme qui correspond à la fiche.',
   options:shuffle([target,...shuffle(alternateDisplays).slice(0,3)]),answers:targetForms});
 }else if(type==='mechanic'){
  const distractors=unique(wrongForms(r).map(form=>display(r,form))).filter(f=>!targetForms.includes(f));
  if(distractors.length<3)return null;
  q.steps.push({prompt:'Quelle forme est correctement conjuguée ?',options:shuffle([target,...shuffle(distractors).slice(0,3)]),answers:targetForms});
 }else if(type==='machine'||type==='repair'){
  if(!contexts[r.v]||!contextualTimes.includes(r.t))return null;
  if(type==='machine'){
   const source=bank[r.v].forms[0][r.p][0];
   const sourceTime=r.t===0?1:0;
   const value=sourceTime===0?source:bank[r.v].forms[sourceTime][r.p][0];
   if(r.forms.includes(value))return null;
   q.line=sentence({...r,t:sourceTime},value);
  }else{
   const wrong=wrongForms(r).find(f=>!alternatives.some(a=>a.form===f));
   if(!wrong)return null;
   q.line=sentence(r,wrong);
  }
  q.steps.push({prompt:type==='machine'?'Mets le verbe au temps demandé. Écris la nouvelle forme.':'Corrige le verbe au temps demandé. Écris seulement la forme corrigée.',answers:r.forms});
 }else if(type==='identity'){
  if(alternatives.some(({t,form})=>accepted.has(normalize(form))&&(t===10||t===11)===(r.t===10||r.t===11)))return null;
  const identical = Object.entries(bank).some(([v,b])=>v!==r.v&&b.forms.some((slots,t)=>
   (t>=13)===(r.t>=13)&&(slots[r.p]??[]).some(form=>normalize(form)===normalize(r.forms[0]))));
  if(identical)return null;
  // The written form gives number and person except at the imperative and participle.
  if(r.t===12&&bank[r.v].forms[12].some((f,i)=>i!==r.p&&f.some(x=>r.forms.includes(x))))return null;
  q.line=target;
  for(const [prompt,answer,options] of [
   ['Quel est l’infinitif ?',r.v,[r.v,...shuffle(Object.keys(bank).filter(v=>v!==r.v)).slice(0,3)]],
   ['Quel est le mode ?',times[r.t].mode,modes.map(([mode])=>mode)],
   ['Quel est le temps ?',times[r.t].name,unique(times.map(t=>t.name))],
   ...(r.t<13?[['À quelle personne est-il conjugué ?',persons[r.p],persons]]:[])
  ])q.steps.push({prompt,answers:[answer],options:shuffle([answer,...shuffle(options.filter(o=>o!==answer)).slice(0,3)])});
 }else if(type==='puzzle'){
  if(!compound.has(r.t))return null;
  const parts=r.forms[0].split(' ');
  const tiles=[...parts];
  for(const w of wrongForms(r).slice(0,5).flatMap(f=>f.split(' '))){
   if(!tiles.includes(w))tiles.push(w);
  }
  q.steps.push({prompt:'Assemble la forme complète, puis valide.',tiles:shuffle(tiles),answers:r.forms});
 }else q.steps.push({prompt:'Écris la forme demandée, puis valide.',answers:r.forms});
 return q;
}
export const availablePeople = config => unique(rows({...config,people:[0,1,2,3,4,5]}).filter(r=>r.t<13).map(r=>r.p));
export function series(config,type,limit=config.count){
 const pool=shuffle(rows(config));
 const groups=new Map();
 for(const row of pool){
  if(!groups.has(row.v))groups.set(row.v,[]);
  groups.get(row.v).push(row);
 }
 const result=[], seen=new Set();
 while(groups.size&&result.length<limit){
  for(const [v,group] of groups){
   if(!group.length){groups.delete(v);continue;}
   const row=group.pop(), q=exercise(row,type);
   const key=type==='memo'?normalize(q?.target):descriptor(row);
   if(q&&!seen.has(key)){
    result.push(q);seen.add(key);
    if(result.length===limit)break;
   }
  }
 }
 return result;
}
export function grade(q,step,answer){
 const value=Array.isArray(answer)?normalizeParts(answer):normalize(answer);
 const expected=q.steps[step].answers;
 const valid=expected.some(x=>normalize(x)===value)||
  (!q.steps[step].options&&expected.some(x=>normalize(display(q,x))===value));
 if(valid)return {ok:true};
 if(q.type==='identity'){
  const type=['infinitif','mode','temps','personne'][step];
  return {ok:false,type,hint:['Cherche l’action que cette forme exprime.','Observe la construction de la proposition.','Compare les marques du temps demandées dans ce mode.','Cherche le sujet ou la marque de l’impératif.'][step]};
 }
 if(q.type==='detective'||q.type==='portal')return {ok:false,type:'temps',hint:'Compare les terminaisons et repère la présence éventuelle d’un auxiliaire.'};
 if(compound.has(q.t)){
  const parts=value.split(' '), target=q.forms[0].split(' ');
  const acceptedAux=target.at(-2);
  const proposedAux=parts.at(-2);
  if(proposedAux!==acceptedAux)return {ok:false,type:'auxiliaire',hint:'Vérifie quel auxiliaire accompagne le verbe dans cet emploi, et son temps.'};
  if(parts.at(-1)!==target.at(-1)){
   const pp=bank[q.v].forms[14].flat();
   return pp.includes(parts.at(-1))?
    {ok:false,type:'accord',hint:'Vérifie le genre et le nombre indiqués.'}:
    {ok:false,type:'participe passé',hint:'Vérifie la forme du participe passé de ce verbe.'};
  }
  if(value!==normalize(q.forms[0]))return {ok:false,type:'forme pronominale',hint:'Vérifie la place et la forme du pronom réfléchi.'};
 }
 const matched=competingForms(q).find(x=>normalize(x.form)===value||normalize(display(q,x.form))===value);
 if(matched)return {ok:false,type:times[matched.t].mode!==times[q.t].mode?'mode':'temps',hint:'Cette forme existe. Vérifie le mode et le temps demandés.'};
 const otherPerson=bank[q.v].forms[q.t].findIndex(forms=>forms.some(f=>normalize(f)===value));
 if(otherPerson>=0&&otherPerson!==q.p)return {ok:false,type:q.t===14?'accord':'personne',hint:'Vérifie à quelle personne ou à quel genre et nombre correspond la terminaison.'};
 return {ok:false,type:'radical ou terminaison',hint:'Vérifie le radical de ce verbe puis la terminaison du temps et de la personne demandés.'};
}
const simpleModels={
 aimer:{0:['aim',['e','es','e','ons','ez','ent']],1:['aim',['ais','ais','ait','ions','iez','aient']]},
 finir:{0:['fin',['is','is','it','issons','issez','issent']]},
 prendre:{2:['pr',['is','is','it','îmes','îtes','irent']]},
 écrire:{2:['écriv',['is','is','it','îmes','îtes','irent']]},
 être:{2:['f',['us','us','ut','ûmes','ûtes','urent']]}
};
export function components(q){
 if(compound.has(q.t)){
  const pieces=q.forms[0].split(' '), pp=pieces.pop(), auxiliary=pieces.pop();
  return [...(pieces.length?[['Pronom réfléchi',pieces.join(' ')]]:[]),['Auxiliaire',auxiliary],['Participe passé',pp]];
 }
 const pattern=simpleModels[q.v]?.[q.t];
 if(!pattern)return [];
 const [stem,endings]=pattern;
 return [['Radical',stem],['Terminaison','−'+endings[q.p]]];
}
export function explanation(q){
 if(compound.has(q.t)){
  const pieces=components(q), parts=pieces.slice(-2).map(([,value])=>'« '+value+' »').join(' et ');
  return 'Dans cet emploi de '+q.v+', on utilise '+parts+', avec l’auxiliaire '+bank[q.v].aux+
   (needsAgreement(q)?' et un participe passé accordé avec le sujet.':'.');
 }
 const pieces=components(q);
 if(pieces.length)return 'Pour '+q.v+' à ce temps, assemble « '+pieces[0][1]+' » et la terminaison « '+pieces[1][1]+' ».';
 return 'Pour '+q.v+', la forme demandée est « '+q.target+' ».';
}
