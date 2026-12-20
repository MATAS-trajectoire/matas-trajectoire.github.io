import {grade,describe,expected,explain} from './engine.mjs';
export const stats={auto:'Réussites autonomes',retry:'Réussites au deuxième essai',help:'Réussites avec aide',fail:'Exercices à retravailler',unknown:'Je ne sais pas'};
function draft(q){
 const answer=q.kind==='paint'?{cut:q.cut?null:q.fig.d,picked:[]}:
  q.kind==='simplify'?{current:q.original,history:[]}:['stack','stages','convert','multi','order'].includes(q.kind)?[]:null;
 return {answer,attempts:0,help:false,done:false,history:[],locked:[]};
}
export const currentTask=r=>r.tasks[r.index]?.steps[0];
export const createRun=(mode,activity,level,tasks,extra={})=>({...extra,mode,activity,level,tasks,index:0,step:0,results:[],draft:draft(tasks[0].steps[0]),complete:false});
export const silent=r=>['ultime','diagnostic'].includes(r.mode)||r.mode==='review'&&r.index>=2;
export function submit(profile,r){
 if(r.complete||r.draft.done)return false;
 const q=currentTask(r),d=r.draft,a=d.answer;
 if(!a?.unknown&&(a===null||typeof a==='string'&&!a.trim()||q.kind==='paint'&&!a.cut||
  q.kind==='stack'&&(!a[0]?.trim()||!a[1]?.trim())||
  ['stages','convert'].includes(q.kind)&&!a.unknown&&(q.steps??q.fields).some((_,i)=>!String(a[i]??'').trim())||
  q.kind==='order'&&a.length!==q.answer.length))return false;
 const result=grade(q,a);
 d.attempts++;d.result=result;
 if(result.locked)d.locked=result.locked;
 const metadata={activity:q.activity,level:r.tasks[r.index].level,skill:q.skill,representation:q.representation,
  conversion:q.conversion,operation:q.operation,format:q.kind,context:[q.prompt,q.math,q.story,q.fig],
  source:[q.prompt,q.math,q.story].filter(Boolean).join(' · '),answer:describe(q,a),expected:expected(q),
  explanation:explain(q,result),fig:q.fig&&['paint','plot'].includes(q.kind)?{...q.fig,n:q.answer}:q.fig,
  bands:q.bands,problems:result.problems};
 if(!result.ok)for(const skill of result.problems){
  const old=profile.pending[skill];
  profile.pending[skill]={...metadata,skill,times:(old?.times??0)+1};
 }
 d.done=result.ok||silent(r)||d.attempts>=2;
 if(d.done){
  const status=result.unknown?'unknown':!result.ok?'fail':d.help?'help':d.attempts>1?'retry':'auto';
  const record={...metadata,status};
  r.results.push(record);profile.records.push(record);
 }
 return true;
}
export function advance(profile,r){
 if(!r.draft.done)return;
 if(r.index+1<r.tasks.length){r.index++;r.draft=draft(currentTask(r));return;}
 r.complete=true;
 if(r.mode==='review'&&r.results.slice(-3).length===3&&r.results.slice(-3).every(x=>x.status==='auto'))delete profile.pending[r.reviewKey];
 if(r.mode==='parcours'&&r.results.filter(x=>x.status==='auto').length/r.results.length>=.8)profile.level=Math.max(profile.level,Math.min(8,r.level+1));
}
