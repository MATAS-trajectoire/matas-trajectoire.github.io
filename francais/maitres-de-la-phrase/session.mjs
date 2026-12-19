import {grade,answerText,correction} from './engine.mjs';
export const stats = {auto:'Réussites autonomes',retry:'Réussites au deuxième essai',help:'Réussites avec aide',fail:'Questions non réussies',manual:'Productions à relire'};
const draft=()=>({answer:null,attempts:0,help:false,done:false});
export function createRun(mode,activity,level,tasks,extra={}) {
 return { mode,activity,level,tasks,index:0,step:0,results:[],draft:draft(),complete:false,compare:false,...extra };
}
export const silent = run=>['diagnostic','ultime','verify'].includes(run.mode)||(run.mode==='review'&&run.index===1);
export function submit(profile,run,q){
 if(run.complete||run.draft.done)return false;
 const answer=run.draft.answer;
 if((q.kind==='single'&&answer===null)||(q.kind==='write'||q.kind==='manual')&&!String(answer??'').trim()||['order','words','blocks'].includes(q.kind)&&!Array.isArray(answer))return false;
 const result=grade(q,answer), d=run.draft;
 if(!result.ok&&d.attempts&&JSON.stringify(d.lastAnswer)===JSON.stringify(answer)&&q.kind!=='single')return false;
 d.lastAnswer=answer;
 d.attempts++;
 for(const problem of result.problems){
  const old=Object.hasOwn(profile.pending,problem.key)?profile.pending[problem.key]:null;
  profile.pending[problem.key]={...problem,times:(old?.times??0)+1,p:q.p,q:q.id,prompt:q.prompt,given:answerText(q,answer),expected:correction(q),explanation:q.explanation};
 }
 d.done=result.ok||result.status==='manual'||silent(run)||d.attempts>=2;
 if(d.done){
  const status=result.status??(!result.ok?'fail':d.attempts>1?'retry':d.help?'help':'auto');
  const record={id:q.id,task:run.tasks[run.index].id,skill:q.skill,move:q.move,activity:run.tasks[run.index].activity,level:run.level,
   status,answer:answerText(q,answer),expected:correction(q),p:q.p,prompt:q.prompt,explanation:q.explanation};
  run.results.push(record);
  if(run.mode!=='review'||run.index===1)profile.records.push(record);
 }
 return true;
}
export function advance(profile,run){
 if(!run.draft.done)return;
 const task=run.tasks[run.index];
 if(run.step+1<task.steps.length){run.step++;run.draft=draft();return;}
 if(task.compare&&!silent(run)&&!run.compare){run.compare=true;return;}
 run.compare=false;
 if(run.index+1<run.tasks.length){run.index++;run.step=0;run.draft=draft();return;}
 run.complete=true;
 if(run.mode==='review'&&run.results.at(-1)?.status==='auto')delete profile.pending[run.reviewKey];
 const scored=run.results.filter(r=>r.status!=='manual');
 if(run.mode==='parcours'&&scored.length&&scored.filter(r=>r.status==='auto').length/scored.length>=.8){
  profile.level=Math.min(6,Math.max(profile.level,run.level+1));
 }
}
