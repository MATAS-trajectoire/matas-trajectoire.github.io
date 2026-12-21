import {series,skills} from './exercises.mjs';
import {grade} from './maths.mjs';
export const silent=r=>['verify','review-check'].includes(r.mode);
export function start(profile,topic,mode,skill){
 const sequence=++profile.sequence;
 const tasks=series(topic,mode==='review-check'?'verify':mode,sequence,skill);
 profile.run={topic,mode,tasks,index:0,attempts:0,checked:false,complete:false,input:'',results:[],skill};
}
const errorSkill=(q,value)=>q.mistake&&grade({kind:'number',answer:q.mistake},value)?'fraction-denominators':q.skill;
export function submit(profile){
 const r=profile.run,q=r.tasks[r.index];
 if(r.complete||r.checked||!r.input.trim())return false;
 r.attempts++;
 const ok=grade(q,r.input);
 const issue=!ok?errorSkill(q,r.input):q.skill;
 r.issue=issue;
 if(!ok&&!silent(r)){
  const key=q.topic+':'+issue;
  profile.pending[key]={topic:q.topic,skill:issue,prompt:q.prompt,answer:r.input,expected:q.display,explain:q.explain};
 }
 r.checked=ok||silent(r)||r.attempts===2;
 if(r.checked){
  const result={topic:r.topic,mode:r.mode,skill:q.skill,status:ok?(r.attempts===1?'auto':'retry'):'fail',answer:r.input,question:q,writing:!['choice','text'].includes(q.kind)&&!q.range};
  r.results.push(result);profile.records.push(result);
  if(!ok&&silent(r))profile.pending[q.topic+':'+issue]={topic:q.topic,skill:issue,prompt:q.prompt,answer:r.input,expected:q.display,explain:q.explain};
 }
 return true;
}
export function advance(profile){
 const r=profile.run;
 if(!r.checked||r.complete)return;
 if(r.index+1<r.tasks.length){r.index++;r.attempts=0;r.input='';r.checked=false;return;}
 r.complete=true;
 if(r.mode==='review-check'&&r.results.length>=3&&r.results.every(x=>x.status==='auto'))delete profile.pending[r.topic+':'+r.skill];
}
export const hint=q=>skills[q.skill][1];
export function progress(profile,id){
 const records=profile.records.filter(x=>x.topic===id);
 const writing=records.filter(x=>x.mode==='verify'&&x.writing&&x.status==='auto');
 if(Object.values(profile.pending).some(x=>x.topic===id))return 'Difficulté identifiée';
 if(new Set(writing.map(x=>x.question?.id)).size>=4)return 'Notion consolidée';
 if(records.some(x=>x.status==='auto'))return 'Réussite autonome observée';
 if(records.length)return 'En cours d’acquisition';
 return profile.recent.includes(id)?'Notion découverte':'Notion non travaillée';
}
