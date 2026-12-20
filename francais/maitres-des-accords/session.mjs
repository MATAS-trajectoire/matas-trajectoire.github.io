import {grade,describe,expected,explain,reportedSkill} from './engine.mjs';
export const stats={auto:'Réussites autonomes',retry:'Réussites au deuxième essai',help:'Réussites avec aide',fail:'Tâches à retravailler'};
const draft=()=>({answer:null,attempts:0,help:false,done:false,history:[]});
export const createRun=(mode,activity,level,tasks,extra={})=>({mode,activity,level,tasks,index:0,step:0,results:[],draft:draft(),complete:false,...extra});
export const silent=r=>['ultime','diagnostic'].includes(r.mode)||r.mode==='review'&&r.index>=2;
export const currentTask=r=>r.tasks[r.index]?.steps[r.step];
export function submit(profile,r){
 const q=currentTask(r),d=r.draft,a=d.answer;
 if(r.complete||d.done||a===null||(typeof a==='string'&&!a.trim())||
  q.kind==='fields'&&!q.ids.every((_,i)=>String(a[i]??'').trim()))return false;
 const result=grade(q,a);
 d.attempts++;
 d.result=result;
 const activity=r.tasks[r.index].activity;
 const details={source:q.source,answer:describe(q,a),expected:expected(q),sentence:q.expected,prompt:q.prompt,
  explanation:explain(q,result),graph:q.t?.graph??[],words:q.t?.b??[],skill:reportedSkill({activity,skill:q.skill}),base:r.tasks[r.index].base,
  activity,level:r.level,direction:r.tasks[r.index].direction,details:result.details};
 if(!result.ok)for(const skill of result.problems){
  const old=profile.pending[skill];
  profile.pending[skill]={...details,skill,times:(old?.times??0)+1};
 }
 d.done=result.ok||silent(r)||d.attempts>=2;
 if(d.done){
  const status=!result.ok?'fail':d.help?'help':d.attempts>1?'retry':'auto';
  const record={...details,status};
  r.results.push(record);
  profile.records.push(record);
 }
 return true;
}
export function advance(profile,r){
 if(!r.draft.done)return;
 if(r.step+1<r.tasks[r.index].steps.length){r.step++;r.draft=draft();return;}
 if(r.index+1<r.tasks.length){r.index++;r.step=0;r.draft=draft();return;}
 r.complete=true;
 if(r.mode==='review'&&r.results.slice(-2).length===2&&r.results.slice(-2).every(x=>x.status==='auto'))delete profile.pending[r.reviewKey];
 if(r.mode==='parcours'&&r.results.filter(x=>x.status==='auto').length/r.results.length>=.8)profile.level=Math.max(profile.level,Math.min(6,r.level+1));
}
