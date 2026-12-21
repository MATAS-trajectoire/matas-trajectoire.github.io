import {migratePending} from './progress.mjs';
const key='scool:time-masters:1';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const question=q=>object(q)&&typeof q.id==='string'&&typeof q.prompt==='string'&&typeof q.source==='string'&&Array.isArray(q.fields)&&q.fields.length>0&&q.fields.length<=4&&q.fields.every(f=>typeof f.label==='string'&&Array.isArray(f.valid)&&f.valid.length&&f.valid.every(x=>typeof x==='string')&&(!f.choices||Array.isArray(f.choices)&&f.choices.every(x=>typeof x==='string')))&&(!q.follow||question(q.follow));
const record=r=>object(r)&&question(r.q)&&Array.isArray(r.answer)&&['auto','retry','help','fail','unknown'].includes(r.status)&&Number.isFinite(r.at);
const memory=m=>Array.isArray(m.cards)&&m.cards.length<=30&&m.cards.every(c=>object(c)&&[c.id,c.verb,c.text,c.label].every(x=>typeof x==='string'))&&['open','found'].every(k=>Array.isArray(m[k])&&m[k].every(v=>m.cards.some(c=>c.id===v)));
const session=r=>r===null||object(r)&&(['libre','parcours','ultime','diagnostic','daily','review','verify','memory'].includes(r.mode))&&
 (r.mode==='memory'?memory(r):Array.isArray(r.tasks)&&r.tasks.length<=100&&r.tasks.every(question)&&Number.isInteger(r.index)&&r.index>=0&&r.index<r.tasks.length&&Array.isArray(r.records)&&r.records.every(record)&&object(r.draft)&&Array.isArray(r.draft.answer)&&Array.isArray(r.draft.locked)&&[0,1,2].includes(r.draft.attempts));
const valid=p=>object(p)&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=60&&
 Array.isArray(p.records)&&p.records.every(record)&&object(p.pending)&&Object.values(p.pending).every(x=>object(x)&&question(x.q)&&Array.isArray(x.answer)&&typeof x.expected==='string')&&
 Array.isArray(p.milestones)&&Array.isArray(p.reviewed)&&object(p.config)&&session(p.run);

function migrate(p){
 const pending=migratePending(p.pending);
 const r=p.run;
 if(r?.pendingBefore)r.pendingBefore=migratePending(r.pendingBefore);
 if(r?.reviewKey&&p.pending[r.reviewKey]&&!pending[r.reviewKey]){
  const old=p.pending[r.reviewKey];
  r.reviewKey=Object.keys(pending).find(key=>pending[key].q.id===old.q.id&&pending[key].skill===r.reviewKey)??r.reviewKey;
 }
 return {...p,pending};
}
export const newProfile=name=>({id:crypto.randomUUID(),name,records:[],pending:{},reviewed:[],milestones:[],config:{},run:null});
export function load(storage){
 try{
  const data=JSON.parse(storage.getItem(key));
  if(data?.version===1&&Array.isArray(data.profiles))return {...data,profiles:data.profiles.filter(valid).map(migrate)};
 }catch{}
 return {version:1,active:null,profiles:[]};
}
export const save=(storage,data)=>storage.setItem(key,JSON.stringify(data));
export const backup=profiles=>JSON.stringify({family:'scool-time-masters',version:1,profiles},null,2);
export function merge(data,raw){
 const imported=JSON.parse(raw);
 if(imported?.family!=='scool-time-masters'||imported.version!==1||!Array.isArray(imported.profiles)||!imported.profiles.length||!imported.profiles.every(valid))throw new Error('Sauvegarde incompatible.');
 for(const original of imported.profiles){
  const p=migrate(original);
  const exists=data.profiles.some(other=>other.id===p.id||other.name===p.name);
  data.profiles.push(exists?{...p,id:crypto.randomUUID(),name:p.name.slice(0,48)+' (importé)'}:p);
 }
 return imported.profiles.length;
}
