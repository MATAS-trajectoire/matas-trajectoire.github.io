import {keys,title} from './engine.mjs?v=4';
export const key='scool:maitres-des-mots:1';
export const empty=()=>({evidence:{},pending:{},sessions:0,diagnostic:null});
export function load(storage){
 try{const v=JSON.parse(storage.getItem(key));if(v?.evidence&&v?.pending)return v;}catch{}
 return empty();
}
export function save(storage,state){try{storage.setItem(key,JSON.stringify(state));}catch{}}
export function note(state,task,grade,autonomous,{first=true}={}){
 if(grade.manual)return;
 for(const c of task.classes){
  const entries=state.evidence[c]??={};
  const item=task.s?.id??task.items?.[0]?.s.id??task.pair?.id??task.entry?.id??task.id;
  const old=entries[item]??{attempts:0,good:0,errors:0,auto:0};
  old.firstAttempts??=old.attempts;
  old.firstSuccesses??=old.auto;
  if(first){old.firstAttempts++;if(grade.ok&&autonomous)old.firstSuccesses++;}
  old.attempts++;
  if(grade.ok){old.good++;if(autonomous)old.auto=1;}
  else if(grade.misses.some(x=>x.c===c))old.errors++;
  old.last=grade.ok;old.lastAt=Date.now();
  entries[item]=old;
 }
 for(const problem of grade.misses){
  const past=state.pending[problem.key];
  state.pending[problem.key]={...problem,at:task.id,times:(past?.times??0)+1};
 }
}
export function summary(state,c){
 const entries=Object.values(state.evidence[c]??{});
 const sum=k=>entries.reduce((s,x)=>s+x[k],0);
 const tries=sum('attempts'),good=sum('good'),issues=sum('errors'),auto=sum('auto');
 const firsts=entries.reduce((s,e)=>s+(e.firstAttempts??e.attempts),0);
 const firstSuccesses=entries.reduce((s,e)=>s+(e.firstSuccesses??e.auto),0);
 const pending=Object.values(state.pending).some(p=>p.c===c);
 const status=!tries?'À découvrir':pending&&issues?'À consolider':auto>=4&&firstSuccesses/firsts>=.75?'Bien maîtrisé dans les exercices réalisés':'En apprentissage';
 return {tries,good,issues,auto,status,recent:entries.sort((a,b)=>(a.lastAt??0)-(b.lastAt??0)).slice(-3).map(e=>e.last?'✓':'À revoir').join(' · ')};
}
export function diagnosis(records){
 return Object.fromEntries(keys.map(c=>{
  const rows=records.filter(r=>r.t.classes.includes(c));
  const correct=rows.filter(r=>r.result.ok).length;
  return [c,{count:rows.length,correct,status:rows.length<2?'Pas encore évalué':correct===rows.length?'Bien reconnu dans ce diagnostic':correct===0?'À travailler':'À consolider'}];
 }));
}
export const concern=p=>p.type==='sélection'?'Repérage · '+title(p.found):p.type==='accord'?(p.detail?'Accord · '+p.detail:'Accord · '+title(p.c)):p.type==='construction'?'Construction de phrase':p.type==='manipulation'?'Manipulation · '+title(p.c):p.found&&p.found!==p.c?title(p.c)+' / '+title(p.found):title(p.c);
