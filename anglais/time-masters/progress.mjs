import {expected,grade,questions,shuffle} from './engine.mjs';

export const statuses={auto:'Autonome',retry:'Après correction',help:'Avec aide',fail:'À revoir',unknown:'Je ne sais pas'};
export const labels={family:'Reconnaître les familles',sound:'Entendre la terminaison -ed',spelling:'Former les verbes réguliers',forms:'Distinguer les trois formes',participle:'Choisir le participe passé',base:'Retrouver la base verbale',irregular:'Former le Past simple irrégulier','past-context':'Employer le Past simple',be:'Choisir was ou were','perfect-builder':'Construire le Present perfect',aux:'Choisir have ou has','perfect-context':'Employer le Present perfect',meaning:'Comprendre le contexte',marker:'Choisir un marqueur temporel',tense:'Choisir le temps',repair:'Vérifier une phrase','base-did':'Utiliser la base après did','perfect-order':'Ordonner une phrase au Present perfect',short:'Donner une réponse brève','short-pronoun':'Choisir le pronom dans une réponse brève','short-aux':'Reprendre l’auxiliaire dans une réponse brève','short-polarity':'Choisir une réponse affirmative ou négative'};

export const draft=()=>({answer:[],attempts:0,locked:[],help:false,words:false,done:false});
export const run=(mode,tasks,extra={})=>({mode,tasks,index:0,records:[],draft:draft(),complete:false,...extra});
export const silent=r=>['ultime','diagnostic','verify'].includes(r.mode);

export const difficultyKey=(skill,q)=>JSON.stringify([skill,q.verb??null]);
export function migratePending(pending){
 return Object.fromEntries(Object.entries(pending).map(([key,item])=>{
  const skill=item.skill??key;
  return [difficultyKey(skill,item.q),{...item,skill}];
 }));
}
const formKey=(q,f)=>{
 if(q.verb){
  if(f.label==='Past simple'||q.skill==='irregular'||q.skill==='past-context'||q.skill==='spelling')return q.verb+':past';
  if(f.label==='Participe passé'||f.label==='Past participle'||q.skill==='perfect-context'||q.skill==='participle')return q.verb+':participle';
  if(f.label==='Base verbale'||q.skill==='base')return q.verb+':base';
 }
 return (q.verb??'grammar')+':'+q.skill+':'+f.label;
};
export const revisionKeys=q=>q.fields.map(f=>formKey(q,f));
export const productionSteps=new Set(['collector','forms','ed','story','transform','pastRepair','builder','experience','ever','perfectRepair','quick']);
export function passed(r){
 const written=r.records.filter(x=>x.production);
 const rate=rows=>rows.length>0&&rows.filter(x=>x.status==='auto').length/rows.length>=.8;
 return rate(r.records)&&(!productionSteps.has(r.activity)||rate(written));
}

export function submit(profile,unknown=false){
 const r=profile.run,d=r.draft,q=r.tasks[r.index];
 if(r.complete||d.done||(!unknown&&q.fields.some((_,i)=>!String(d.answer[i]??'').trim())))return false;
 const result=unknown?{ok:false,correct:[],issues:[]}:grade(q,d.answer);
 const previous=d.attempts++;
 d.result=result;
 d.done=result.ok||d.attempts>=2||silent(r);
 if(!d.done)d.locked=result.correct;
 if(!result.ok&&!unknown&&r.mode!=='verify'){
  for(const issue of result.issues){
   const key=difficultyKey(issue,q),old=profile.pending[key];
   profile.pending[key]={skill:issue,q,answer:[...d.answer],expected:expected(q),at:Date.now(),count:1+(old?.count??0)};
  }
 }
 if(d.done){
  const status=unknown?'unknown':!result.ok?'fail':d.help?'help':previous?'retry':'auto';
  const record={q,answer:[...d.answer],status,at:Date.now(),production:q.fields.some(f=>!f.choices)&&!q.tokens,lexicalHelp:d.words};
  r.records.push(record);
  profile.records.push(record);
 }
 return true;
}

export function advance(profile){
 const r=profile.run,q=r.tasks[r.index];
 if(!r.draft.done||r.complete)return;
 if(q.follow&&!silent(r))r.tasks.splice(r.index+1,0,q.follow);
 if(r.index+1<r.tasks.length){r.index++;r.draft=draft();return;}
 r.complete=true;
 const independent=r.records.filter(x=>x.status==='auto').length;
 if(r.mode==='parcours'&&passed(r)){
  const milestone=r.level+':'+r.stage;
  if(!profile.milestones.includes(milestone))profile.milestones.push(milestone);
 }
 if(r.mode==='verify'&&r.records.length>=3&&independent===r.records.length){
  profile.reviewed.push({skill:r.reviewKey,at:Date.now()});
  delete profile.pending[r.reviewKey];
 }
}

export function remediation(pending,skill){
 const map={'short-aux':'short','short-pronoun':'short','short-polarity':'short',aux:'perfect-builder'};
 const target=map[skill]??skill;
 const ids=[pending.q.activity,'story','experience','pastRepair','perfectRepair','builder','transform','collector','ed'];
 const pool=shuffle([...new Set(ids)].flatMap(id=>questions(id,{written:true})));
 const used=new Set([pending.q.source]);
 return pool.filter(q=>{
  if(used.has(q.source)||pending.q.verb&&q.verb!==pending.q.verb)return false;
  const related=['irregular','past-context'].includes(target)?['irregular','past-context','spelling']:['participle','perfect-context'].includes(target)?['participle','perfect-context']:target==='perfect-builder'?['aux','perfect-builder']: [target];
  if(!related.includes(q.skill))return false;
  used.add(q.source);
  return true;
 });
}

const day=86400000;
export function dueDate(records){
 if(!records.length)return 0;
 const last=records.at(-1);
 if(last.status!=='auto')return last.at;
 const dates=[...new Set(records.filter(r=>r.status==='auto').map(r=>new Date(r.at).toISOString().slice(0,10)))];
 return last.at+([1,3,7,14][Math.min(3,dates.length-1)]??1)*day;
}
export function daily(profile){
 const filter=profile.config.daily;
 const activityIds=filter?.type==='réguliers'?['story','experience','ed']:filter?.type==='irréguliers'?['forms','story','experience']:['forms','story','experience','quick','ed'];
 const pool=shuffle(activityIds.flatMap(id=>questions(id,{written:true,...filter})).filter(q=>!filter||q.verb));

 const historical=new Map();
 for(const r of profile.records.filter(r=>r.production)){
  for(const key of revisionKeys(r.q)){
   if(!historical.has(key))historical.set(key,[]);
   historical.get(key).push(r);
  }
 }
 const latestIssue=new Set(Object.values(profile.pending).flatMap(p=>revisionKeys(p.q)));
 const ranked=pool.map(q=>{
  const keys=revisionKeys(q), history=keys.flatMap(key=>historical.get(key)??[]);
  const priority=keys.some(key=>latestIssue.has(key))?0:keys.some(key=>historical.has(key)&&dueDate(historical.get(key))<=Date.now())?1:history.length?3:2;
  return {q,keys,priority};
 }).sort((a,b)=>a.priority-b.priority);
 const result=[],seen=new Set();
 for(const {q,keys} of ranked){
  if(keys.some(key=>seen.has(key)))continue;
  keys.forEach(key=>seen.add(key));result.push(q);
  if(result.length===5)break;
 }
 return result;
}
