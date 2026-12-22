import {families,decimal} from './conversion.mjs';
import {skills,series,valid} from './exercises.mjs';
export const key='scool:maitres-des-mesures:1';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const task=q=>object(q)&&Object.hasOwn(families,q.family)&&Object.hasOwn(skills,q.skill)&&typeof q.prompt==='string'&&typeof q.answer==='string'&&typeof q.explain==='string'&&['choice','number','unit','table','comma'].includes(q.kind)&&
 (q.kind!=='choice'||Array.isArray(q.choices)&&q.choices.every(x=>typeof x==='string'))&&
 (q.kind!=='table'||Array.isArray(q.cells)&&q.cells.length<=50&&q.cells.every(c=>object(c)&&Number.isInteger(c.power)&&typeof c.digit==='string'))&&
 (q.kind!=='comma'||Boolean(decimal(q.value))&&Number.isInteger(q.point));
const record=x=>object(x)&&task(x.task)&&['auto','retry','fail'].includes(x.status)&&typeof x.writing==='boolean';
const validRun=r=>r===null||object(r)&&['libre','parcours','diagnostic','ultime','revanche','verification'].includes(r.mode)&&object(r.config)&&Array.isArray(r.tasks)&&r.tasks.length>0&&r.tasks.length<=48&&r.tasks.every(task)&&
 Number.isInteger(r.index)&&r.index>=0&&r.index<r.tasks.length&&[0,1,2].includes(r.attempts)&&typeof r.input==='string'&&
 object(r.values)&&(r.point===undefined||Number.isInteger(r.point)&&Math.abs(r.point)<=50)&&Array.isArray(r.results)&&r.results.every(record);
const profile=p=>object(p)&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=48&&Number.isSafeInteger(p.sequence)&&p.sequence>=0&&object(p.configs)&&object(p.pending)&&
 Object.values(p.pending).every(x=>object(x)&&task(x.task)&&typeof x.answer==='string')&&object(p.milestones)&&Array.isArray(p.records)&&p.records.every(record)&&validRun(p.run);
export const fresh=name=>({id:crypto.randomUUID(),name,sequence:0,records:[],pending:{},milestones:{},configs:{},run:null});
export function load(storage){
 try{
  const db=JSON.parse(storage.getItem(key));
  if(db?.version===1&&Array.isArray(db.profiles))return {...db,profiles:db.profiles.filter(profile)};
 }catch{}
 return {version:1,active:null,profiles:[]};
}
export const save=(storage,data)=>storage.setItem(key,JSON.stringify(data));
export const backup=profiles=>JSON.stringify({family:'scool-mesures',version:1,profiles},null,2);
export function merge(db,raw){
 const imported=JSON.parse(raw);
 if(imported?.family!=='scool-mesures'||imported.version!==1||!Array.isArray(imported.profiles)||!imported.profiles.length||!imported.profiles.every(profile))throw Error('Fichier incompatible.');
 for(const p of imported.profiles){
  const duplicate=db.profiles.some(x=>x.id===p.id||x.name===p.name);
  db.profiles.push(duplicate?{...p,id:crypto.randomUUID(),name:p.name.slice(0,36)+' (importé)'}:p);
 }
}
const draft=()=>({attempts:0,checked:false,input:'',values:{},point:undefined});
export const silent=r=>['diagnostic','ultime','verification'].includes(r.mode);
export function prepare(p,config,mode){
 return series(config,p.sequence+1,mode);
}
export function start(p,config,mode,tasks){
 p.sequence++;
 p.run={mode,config,tasks,index:0,complete:false,results:[],...draft()};
}
export function submit(p){
 const r=p.run,q=r.tasks[r.index];
 if(r.complete||r.checked)return false;
 const raw=q.kind==='table'?r.values:q.kind==='comma'?r.point:r.input;
 if(raw===undefined||typeof raw==='string'&&!raw.trim()||q.kind==='table'&&!Object.values(raw).some(Boolean))return false;
 const correct=valid(q,raw);
 r.attempts++;r.checked=correct||r.attempts===2||silent(r);
 const answer=q.kind==='table'?q.cells.map(cell=>r.values[cell.power]||'·').join(' '):q.kind==='comma'?'Position '+raw:r.input;
 const issue=q.family+':'+q.skill;
 if(!correct&&r.mode!=='verification')p.pending[issue]={task:q,answer};
 if(r.checked){
  const status=correct?(r.attempts===1?'auto':'retry'):'fail';
  const result={task:q,status,answer,mode:r.mode,writing:q.kind!=='choice'};
  r.results.push(result);p.records.push(result);
 }
 return true;
}
export function advance(p){
 const r=p.run;
 if(!r.checked||r.complete)return;
 if(r.index+1<r.tasks.length){r.index++;Object.assign(r,draft());return;}
 r.complete=true;
 const auto=r.results.filter(x=>x.status==='auto').length;
 if(r.mode==='parcours'&&auto/r.tasks.length>=.8)p.milestones[r.config.family]=Math.max(p.milestones[r.config.family]??0,r.config.step+1);
 if(r.mode==='verification'&&r.tasks.length>=3&&auto===r.tasks.length)delete p.pending[r.config.family+':'+r.config.skill];
}
