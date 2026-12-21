import {grade,expected,questions,series} from './engine.mjs';
export const statusLabels={auto:'Autonome',retry:'Après correction',help:'Avec aide',fail:'À revoir',unknown:'Je ne sais pas'};
export const draft=()=>({answers:[],attempts:0,help:false,locked:[],done:false});
export const assessment=r=>['ultime','diagnostic','verify'].includes(r.mode);
export const createRun=(mode,tasks,options={})=>({mode,tasks,index:0,records:[],draft:draft(),done:false,...options});
export const keyOf=q=>JSON.stringify([q.activity,q.verb??q.id,q.fields.map(f=>f.label)]);
export function submit(p,unknown=false){
 const r=p.run,d=r.draft,q=r.tasks[r.index];
 if(!q||r.done||d.done||(!unknown&&q.fields.some((_,i)=>!d.answers[i]?.trim())))return false;
 const correctness=unknown?[]:grade(q,d.answers);
 const success=!unknown&&correctness.every(Boolean);
 d.attempts++;
 d.done=success||assessment(r)||d.attempts>=2;
 d.locked=correctness;
 if(!success&&!unknown&&r.mode!=='verify'){
  for(const [i,correct] of correctness.entries()){
   if(correct)continue;
   const field=q.fields[i],key=JSON.stringify([q.activity,q.verb??q.id,field.label]);
   p.pending[key]={q,field:field.label,index:i,answer:d.answers[i],at:Date.now(),count:(p.pending[key]?.count??0)+1};
  }
 }
 if(d.done){
  const status=unknown?'unknown':!success?'fail':d.help?'help':d.attempts>1?'retry':'auto';
  const result={q,status,answers:[...d.answers],at:Date.now(),written:!q.tokens&&q.fields.some(f=>!f.options)};
  r.records.push(result);p.records.push(result);
 }
 return true;
}
export function advance(p){
 const r=p.run;
 if(r.done||!r.draft.done)return false;
 if(r.index+1<r.tasks.length){r.index++;r.draft=draft();return true;}
 r.done=true;
 if(r.mode==='verify'&&r.records.length>=3&&r.records.every(x=>x.status==='auto'))delete p.pending[r.reviewKey];
 if(r.mode==='route'){
  const written=r.records.filter(x=>x.written);
  const scored=rows=>rows.length&&rows.filter(x=>x.status==='auto').length/rows.length>=.8;
  if(scored(r.records)&&(!r.requiresWriting||scored(written))&&!p.milestones.includes(r.step))p.milestones.push(r.step);
 }
 return true;
}
export function reviewPlan(item){
 const q=item.q;
 const pool=series([q.activity],20,q.verb?{verbs:[q.verb]}:{}).filter(other=>other.id!==q.id&&other.fields.some(f=>f.label===item.field));
 return {training:pool.slice(0,2),verify:pool.slice(2,5)};
}
export const core=['sammler','formen','praesens','partizip','aux','perfekt','klammer','richtig','modal','reparatur','familien','maschine','detektiv','paare','partikel'];
const day=86400000;
export function daily(p,now=Date.now()){
 const latest=new Map(),counts=new Map();
 for(const r of p.records.filter(x=>x.written)){
  const key=keyOf(r.q);latest.set(key,r);
  if(r.status==='auto'){
   if(!counts.has(key))counts.set(key,new Set());
   counts.get(key).add(new Date(r.at).toISOString().slice(0,10));
  }
 }
 const candidates=series(['praesens','formen','partizip','perfekt','maschine'],1000,p.selection?.length?{verbs:p.selection}:{});
 const overdue=(key,r)=>r.status!=='auto'||now-r.at>=[1,3,7,14][Math.max(0,Math.min(3,(counts.get(key)?.size??1)-1))]*day;
 const rank=q=>Object.values(p.pending).some(item=>keyOf(item.q)===keyOf(q))?0:latest.has(keyOf(q))&&overdue(keyOf(q),latest.get(keyOf(q)))?1:latest.has(keyOf(q))?3:2;
 const out=[],seen=new Set();
 for(const q of candidates.sort((a,b)=>rank(a)-rank(b))){
  if(seen.has(keyOf(q)))continue;
  seen.add(keyOf(q));out.push(q);
  if(out.length===5)break;
 }
 return out;
}
export const correction=r=>expected(r.q);
