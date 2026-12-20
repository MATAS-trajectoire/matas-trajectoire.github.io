import {fact,tables,pairs,shuffle,views,grade,describe,expected} from './maths.mjs';
import {diagnostic,fromFact,makeQuestion,targeted} from './generator.mjs';

const day=86400000;
export const policy={minimum:4,minimumSeparation:3*60000,laterSession:day,rate:.8,window:8,intervals:[1,3,7,14],reviewPasses:2};
export const statuses={
 unseen:['·','Non évalué'],learning:['◔','En acquisition'],difficult:['!','À consolider'],
 mastered:['✓','Maîtrisé'],due:['↻','À réactiver']
};
export const stats={auto:'Réussites autonomes',retry:'Après correction',help:'Avec aide',fail:'À retravailler',unknown:'Je ne sais pas'};
const isWritten=r=>r.format==='text'&&r.evidence!==false;
function independent(rows,settings){
 const accepted=[];
 for(const r of rows){
  const last=accepted.at(-1);
  if(!last||r.run!==last.run&&r.at-last.at>=settings.minimumSeparation)accepted.push(r);
 }
 return accepted;
}
export function mastery(rows,now=Date.now(),settings=policy){
 if(!rows.length)return {status:'unseen',valid:0,dueAt:null};
 const written=rows.filter(isWritten);
 const last=rows.at(-1),failure=rows.findLastIndex(r=>r.evidence!==false&&(r.status==='fail'||r.status==='unknown'||r.attempts>1));
 const tested=independent(written,settings);
 const cutoff=tested.slice(-settings.window);
 const successes=independent(rows.slice(failure+1).filter(r=>isWritten(r)&&r.status==='auto'),settings);
 const later=successes.length>1&&successes.at(-1).at-successes[0].at>=settings.laterSession;
 const hasMastery=successes.length>=settings.minimum&&later&&cutoff.filter(r=>r.status==='auto').length/cutoff.length>=settings.rate;
 const days=settings.intervals[Math.max(0,Math.min(settings.intervals.length-1,successes.length-1))];
 const dueAt=last.at+days*day;
 const difficult=last.status==='fail'||last.status==='unknown'||last.attempts>1||failure>=0&&successes.length<settings.minimum;
 return {status:hasMastery?(now>=dueAt?'due':'mastered'):difficult?'difficult':'learning',valid:successes.length,dueAt};
}
export function history(profile,id){
 return profile.records.filter(r=>r.id===id).sort((a,b)=>a.at-b.at);
}
export function daily(profile,now=Date.now(),rng=Math.random){
 const known=new Map();
 for(const r of profile.records)if(r.q?.form&&r.evidence!==false)known.set(r.id,r.q);
 const pool=[...pairs.map(([a,b])=>fact(a,b)),...known.values()];
 const entries=[...new Map(pool.map(q=>[q.id,q])).values()];
 const list={priority:[],learning:[],other:[]};
 for(const q of entries){
  const m=mastery(history(profile,q.id),now);
  const priority=profile.pending[q.id]||m.status==='difficult'||m.dueAt!==null&&m.dueAt<=now;
  list[priority?'priority':m.status==='learning'?'learning':'other'].push(q);
 }
 const groups=new Set(),out=[];
 const add=(qs,n)=>{
  for(const q of shuffle(qs,rng)){
   if(n<=0)break;
   if(groups.has(q.group))continue;
   groups.add(q.group);out.push(q);n--;
  }
 };
 add(list.priority,6);add(list.learning,4);add(list.other,2);
 add(entries,12-out.length);
 return shuffle(out,rng).map(fromFact);
}
export function recommend(records){
 const sets=[[1,2,5,10],[3,4],[6,8],[7,9],[11,12]];
 for(let i=0;i<sets.length;i++){
  const rows=records.filter(r=>r.view==='mul'&&sets[i].includes(r.table));
  if(rows.length<sets[i].length*2||rows.filter(r=>r.status==='auto').length/rows.length<.8)return i+1;
 }
 const div=records.filter(r=>r.view==='div');
 if(div.length<2||div.filter(r=>r.status==='auto').length/div.length<.8)return 6;
 return 7;
}
export const reviewLabel=q=>q.calc&&q.form?'Je dois revoir '+q.calc:q.activity==='multiples'?'Je revois les résultats du livret de '+q.table:
 q.activity==='batisseur'?'Je cherche les paires de facteurs de '+(q.a*q.b):'Je revois la famille de '+q.a+' et '+q.b;
export function remedy(q,rng=Math.random){
 if(q.form)return targeted(q,8,rng);
 const alternatives=shuffle(tables.filter(n=>n!==q.b),rng).slice(0,6).map((n,i)=>makeQuestion(q.activity,q.table,n,q.table,i+1,{level:3,format:'ecrit'},rng));
 alternatives.splice(3,0,q);
 return alternatives.map(q=>({id:q.id,steps:[q]}));
}
const draft=q=>({answer:q.kind==='slots'||q.kind==='factors'||q.kind==='multi'?[]:null,tries:0,help:false,locked:[],done:false,errors:[]});
export const current=r=>r?.tasks[r.index]?.steps[0];
export function createRun(mode,activity,tasks,extra={}){
 const run={...extra,id:crypto.randomUUID(),mode,activity,tasks,index:0,step:0,results:[],complete:false};
 run.draft=mode==='memory'?{}:draft(current(run));
 return run;
}
export const silent=r=>['diagnostic','ultime','chrono','verify'].includes(r.mode)||r.mode==='review'&&r.index>=3;
export function memoryFlip(r,id){
 const m=r.memory,card=m.deck.find(x=>x.id===id);
 if(r.complete||!card||m.open.includes(id)||m.found.includes(id)||m.open.length>=2)return false;
 m.open.push(id);
 if(m.open.length<2)return true;
 const [x,y]=m.open.map(k=>m.deck.find(c=>c.id===k));
 m.moves++;
 if(x.value===y.value&&x.side!==y.side){
  m.found.push(...m.open);m.open=[];
  if(m.found.length===m.deck.length)r.complete=true;
 }
 return true;
}
function record(profile,r,q,result,status,value,now,tries,assisted=false,evidence=true){
 const item={id:q.id,group:q.group,table:q.table,view:q.view,format:q.kind,run:r.id,activity:q.activity??r.activity,q,
  status,attempts:tries,at:now,evidence,calc:q.calc,given:describe(value),expected:expected(q),detail:q.detail,
  error:tries>1?describe(r.draft.errors[0]):result.ok?'':describe(value)};
 r.results.push(item);
 if(r.mode==='chrono')return;
 profile.records.push(item);
 if(!result.ok||tries>1){
  if(!profile.pending[q.id]||!result.ok){
   profile.pending[q.id]={q,at:now,error:describe(tries>1&&result.ok?r.draft.errors.at(-1):value),expected:expected(q),detail:q.detail};
  }
 }else if(status==='auto'&&!assisted&&evidence&&isWritten(item)&&profile.pending[q.id]){
  const pending=profile.pending[q.id];
  const found=independent(history(profile,q.id).filter(r=>r.at>pending.at&&r.status==='auto'&&isWritten(r)),policy);
  if(found.length>=policy.reviewPasses&&found.at(-1).at-found[0].at>=policy.laterSession)delete profile.pending[q.id];
 }
}
export function submit(profile,r,now=Date.now()){
 if(r.complete||r.draft.done)return false;
 const q=current(r),d=r.draft,a=d.answer;
 if(a===null||typeof a==='string'&&!a.trim()||!a?.unknown&&['slots','factors'].includes(q.kind)&&
  Array.from({length:q.slots?.length??q.want},(_,i)=>String(a[i]??'').trim()).some(x=>!x))return false;
 const result=grade(q,a);
 d.tries++;d.result=result;
 if(!result.ok)d.errors.push(structuredClone(a));
 if(result.locked)d.locked=result.locked;
 if(!result.ok&&!silent(r)&&d.tries<2)return true;
 d.done=true;
 const status=ok=>result.unknown?'unknown':!ok?'fail':d.help?'help':d.tries===2?'retry':'auto';
 if(q.form&&(r.mode==='libre'||r.mode==='daily')&&(!result.ok||d.tries>1)){
  r.reintroduced??=[];
  if(!r.reintroduced.includes(q.id)){
   const at=r.tasks.findIndex((t,i)=>i>=r.index+4&&t.steps[0].table===q.table&&
    r.tasks[i-1]?.id!==q.id&&r.tasks[i+1]?.id!==q.id);
   if(at>=0){r.tasks[at]={id:q.id,steps:[q]};r.reintroduced.push(q.id);}
  }
 }
 if(q.kind==='slots'&&!result.unknown){
  let retryNeeded=false;
  q.slots.forEach((slot,i)=>{
   const ok=result.locked[i],onlyOnce=d.tries===1||d.firstLocks?.[i];
   if(!ok||!onlyOnce)retryNeeded=true;
   const st=ok&&onlyOnce&&!d.help?'auto':status(ok);
   record(profile,r,{...slot,activity:r.activity},{ok},st,a[i],now,onlyOnce?1:d.tries,d.help,false);
  });
  d.status=retryNeeded?status(result.ok):status(true);
 }else{
  d.status=status(result.ok);
  record(profile,r,q,result,d.status,a,now,d.tries,d.help);
 }
 return true;
}
export function saveFirstLocks(r){
 if(r.draft.tries===1&&!r.draft.done&&r.draft.locked.length)r.draft.firstLocks=[...r.draft.locked];
}
export function advance(profile,r){
 if(!r.draft.done)return false;
 if(r.index+1<r.tasks.length){r.index++;r.draft=draft(current(r));return true;}
 r.complete=true;
 if(r.mode==='parcours'&&r.results.filter(x=>x.status==='auto'&&x.format==='text').length/r.results.length>=.8){
  profile.level=Math.max(profile.level,Math.min(8,r.level+1));
 }
 if(r.mode==='diagnostic')profile.recommended=recommend(r.results);
 if(r.mode==='chrono'){
  profile.chrono??=[];
  profile.chrono.push({config:r.clockKey,score:r.results.filter(x=>x.status==='auto').length,
   elapsed:r.elapsed??0,count:r.results.length,at:Date.now()});
 }
 return true;
}
