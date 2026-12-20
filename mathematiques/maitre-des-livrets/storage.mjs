import {activities,factor} from './maths.mjs';
export const key='scool:maitre-des-livrets:1';
export const fresh=()=>({version:1,active:null,profiles:[]});
export const profile=name=>({id:crypto.randomUUID(),name,records:[],pending:{},level:1,run:null});
const dict=v=>Boolean(v)&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max=2000)=>typeof v==='string'&&v.length<=max;
const within=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const kinds=new Set(['text','choice','multi','slots','factors']);
const modes=new Set(['libre','parcours','diagnostic','ultime','review','daily','chrono','memory','verify','grid']);
const qValid=q=>dict(q)&&text(q.id)&&text(q.activity)&&text(q.calc)&&text(q.prompt)&&kinds.has(q.kind)&&
 factor(q.table)&&factor(q.a)&&factor(q.b)&&
 (q.kind==='choice'?Array.isArray(q.choices)&&q.choices.length===4&&q.choices.every(Number.isInteger):
 q.kind==='multi'?Array.isArray(q.choices)&&q.choices.length<=20:true)&&
 (q.kind==='slots'?Array.isArray(q.slots)&&q.slots.length>0&&q.slots.length<=4&&q.slots.every(x=>text(x.calc)&&Number.isInteger(x.answer)):true)&&
 (q.kind==='factors'?within(q.want,1,12)&&Array.isArray(q.answer):true);
const recordValid=r=>dict(r)&&text(r.id)&&text(r.calc)&&factor(r.table)&&Number.isFinite(r.at)&&within(r.attempts,1,2)&&
 ['auto','retry','help','fail','unknown'].includes(r.status)&&dict(r.q);
function memoryValid(m){
 if(!dict(m)||!Array.isArray(m.deck)||!Array.isArray(m.open)||!Array.isArray(m.found)||!within(m.moves,0,100000)||
 ![8,12,16,20].includes(m.deck.length)||m.open.length>2||!m.deck.every(c=>within(c.id,0,m.deck.length-1)&&['A','B'].includes(c.side)&&within(c.value,1,144)&&text(c.text,40)))return false;
 const ids=m.deck.map(c=>c.id);
 return new Set(ids).size===ids.length&&new Set([...m.open,...m.found]).size===m.open.length+m.found.length&&
 [...m.open,...m.found].every(id=>ids.includes(id))&&m.deck.every(c=>m.deck.filter(o=>o.value===c.value&&o.side!==c.side).length===1);
}
function runValid(r){
 if(r===null)return true;
 if(!dict(r)||!modes.has(r.mode)||!text(r.id)||!Array.isArray(r.results)||!r.results.every(recordValid)||!dict(r.draft)||
 !Array.isArray(r.tasks)||typeof r.complete!=='boolean')return false;
 if(r.mode==='memory')return memoryValid(r.memory);
 return r.tasks.length>0&&r.tasks.length<=100&&within(r.index,0,r.tasks.length-1)&&
 r.tasks.every(t=>Array.isArray(t?.steps)&&t.steps.length===1&&qValid(t.steps[0]))&&
 within(r.draft.tries,0,2)&&Array.isArray(r.draft.locked)&&Array.isArray(r.draft.errors);
}
function recentValid(recent){
 return recent===undefined||dict(recent)&&Object.entries(recent).every(([id,c])=>(id==='mixte'||Object.hasOwn(activities,id))&&dict(c)&&
 Array.isArray(c.selected)&&c.selected.every(factor)&&within(c.level,1,8)&&[10,20,30,50].includes(c.size)&&
 ['qcm','ecrit','mixte'].includes(c.format)&&Array.isArray(c.ops)&&c.ops.every(o=>['mul','div','hole'].includes(o))&&
 [4,6,8,10].includes(c.pairs)&&['mul','div','mixte','equivalent'].includes(c.memoryMode));
}
const valid=p=>dict(p)&&text(p.id,128)&&p.id.length>0&&text(p.name,60)&&p.name.trim()&&
 within(p.level,1,8)&&(p.recommended===undefined||within(p.recommended,1,8))&&
 Array.isArray(p.records)&&p.records.every(recordValid)&&dict(p.pending)&&
 Object.values(p.pending).every(x=>dict(x)&&dict(x.q)&&text(x.q.id)&&factor(x.q.table)&&Number.isFinite(x.at))&&
 (p.chrono===undefined||Array.isArray(p.chrono)&&p.chrono.every(c=>text(c.config)&&Number.isFinite(c.elapsed)&&within(c.count,10,30)&&within(c.score,0,c.count)))&&
 recentValid(p.recent)&&runValid(p.run);
export function read(storage){
 try{
  const data=JSON.parse(storage.getItem(key));
  if(data?.version===1&&Array.isArray(data.profiles)&&data.profiles.every(valid))return data;
 }catch{}
 return fresh();
}
export function write(storage,data){storage.setItem(key,JSON.stringify(data));}
export const backup=profiles=>({app:key,version:1,profiles});
export function merge(data,file){
 if(file?.app!==key||file.version!==1||!Array.isArray(file.profiles)||!file.profiles.length||!file.profiles.every(valid)){
  throw Error('Cette sauvegarde n’est pas compatible avec Le maître des livrets.');
 }
 let count=0;
 for(const incoming of file.profiles){
  const original=JSON.stringify(incoming);
  if(data.profiles.some(p=>JSON.stringify(p)===original||p.importCopy===original))continue;
  const conflict=data.profiles.some(p=>p.id===incoming.id||p.name===incoming.name);
  data.profiles.push(conflict?{...incoming,id:crypto.randomUUID(),name:incoming.name.slice(0,48)+' (importé)',importCopy:original}:incoming);
  count++;
 }
 return count;
}
