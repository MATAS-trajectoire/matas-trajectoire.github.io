import {available} from './catalog.mjs';
export const key='scool:grand-atlas:1';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const ids=new Set(available.map(p=>p.id));
const strings=x=>Array.isArray(x)&&x.every(v=>ids.has(v));
const validRecord=r=>object(r)&&ids.has(r.topic)&&['auto','retry','fail'].includes(r.status)&&['train','verify','review','review-check'].includes(r.mode);
const runValid=r=>r===null||object(r)&&ids.has(r.topic)&&['train','verify','review','review-check'].includes(r.mode)&&
 Array.isArray(r.tasks)&&r.tasks.length>=1&&r.tasks.length<=5&&r.tasks.every(q=>object(q)&&q.topic===r.topic&&typeof q.prompt==='string'&&typeof q.display==='string')&&
 Number.isInteger(r.index)&&r.index>=0&&r.index<r.tasks.length&&[0,1,2].includes(r.attempts)&&typeof r.input==='string'&&Array.isArray(r.results)&&r.results.every(validRecord);
const valid=p=>object(p)&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=48&&
 strings(p.favorites)&&strings(p.recent)&&Array.isArray(p.records)&&p.records.every(validRecord)&&object(p.pending)&&
 Object.values(p.pending).every(x=>object(x)&&ids.has(x.topic)&&typeof x.skill==='string'&&typeof x.prompt==='string')&&Number.isSafeInteger(p.sequence)&&p.sequence>=0&&runValid(p.run);
export const createProfile=name=>({id:crypto.randomUUID(),name,favorites:[],recent:[],records:[],pending:{},sequence:0,run:null});
export function load(storage){
 try{
  const data=JSON.parse(storage.getItem(key));
  if(data?.version===1&&Array.isArray(data.profiles))return {...data,profiles:data.profiles.filter(valid)};
 }catch{}
 return {version:1,active:null,profiles:[]};
}
export const save=(storage,db)=>storage.setItem(key,JSON.stringify(db));
export const serialize=profiles=>JSON.stringify({family:'scool-grand-atlas',version:1,profiles},null,2);
export function importProfiles(db,raw){
 const data=JSON.parse(raw);
 if(data?.family!=='scool-grand-atlas'||data.version!==1||!Array.isArray(data.profiles)||!data.profiles.length||!data.profiles.every(valid))throw new Error('Format incompatible.');
 for(const p of data.profiles){
  const duplicate=db.profiles.some(x=>x.id===p.id||x.name===p.name);
  db.profiles.push(duplicate?{...p,id:crypto.randomUUID(),name:p.name.slice(0,36)+' (importé)'}:p);
 }
 return data.profiles.length;
}
