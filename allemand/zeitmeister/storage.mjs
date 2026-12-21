const key='scool:zeitmeister:1';
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string';
const task=x=>object(x)&&text(x.id)&&text(x.source)&&text(x.prompt)&&Array.isArray(x.fields)&&x.fields.length>0&&x.fields.length<=4&&
 x.fields.every(f=>text(f.label)&&Array.isArray(f.valid)&&f.valid.length>0&&f.valid.every(text)&&(!f.options||Array.isArray(f.options)&&f.options.every(text)));
const result=x=>object(x)&&task(x.q)&&Array.isArray(x.answers)&&['auto','retry','help','fail','unknown'].includes(x.status)&&Number.isFinite(x.at);
const validRun=r=>r===null||object(r)&&(
 r.mode==='memory'?Array.isArray(r.cards)&&r.cards.length<=12&&r.cards.every(c=>object(c)&&text(c.id)&&text(c.text)&&text(c.pair))&&
 ['open','found'].every(k=>Array.isArray(r[k])&&r[k].every(id=>r.cards.some(c=>c.id===id))):
 ['libre','ultime','diagnostic','daily','route','training','verify'].includes(r.mode)&&Array.isArray(r.tasks)&&r.tasks.length>0&&r.tasks.length<=50&&r.tasks.every(task)&&Number.isInteger(r.index)&&r.index>=0&&r.index<r.tasks.length&&
 Array.isArray(r.records)&&r.records.every(result)&&object(r.draft)&&Array.isArray(r.draft.answers)&&Array.isArray(r.draft.locked)&&[0,1,2].includes(r.draft.attempts));
const valid=p=>object(p)&&text(p.id)&&text(p.name)&&p.name.trim()&&p.name.length<=60&&Array.isArray(p.records)&&p.records.every(result)&&object(p.pending)&&
 Object.values(p.pending).every(i=>object(i)&&task(i.q)&&text(i.field)&&text(i.answer)&&Number.isInteger(i.index)&&i.index>=0&&i.index<i.q.fields.length)&&
 Array.isArray(p.milestones)&&p.milestones.every(Number.isInteger)&&validRun(p.run);
export const newProfile=name=>({id:crypto.randomUUID(),name,records:[],pending:{},milestones:[],run:null});
export function load(storage){
 try{
  const db=JSON.parse(storage.getItem(key));
  if(db?.version===1&&Array.isArray(db.profiles))return {...db,profiles:db.profiles.filter(valid)};
 }catch{}
 return {version:1,active:null,profiles:[]};
}
export const persist=(storage,db)=>storage.setItem(key,JSON.stringify(db));
export const backup=profiles=>JSON.stringify({family:'scool-zeitmeister',version:1,profiles},null,2);
export function merge(db,raw){
 const file=JSON.parse(raw);
 if(file?.family!=='scool-zeitmeister'||file.version!==1||!Array.isArray(file.profiles)||!file.profiles.length||!file.profiles.every(valid))throw new Error('Sauvegarde incompatible.');
 for(const p of file.profiles){
  const duplicate=db.profiles.some(x=>x.id===p.id||x.name===p.name);
  db.profiles.push(duplicate?{...p,id:crypto.randomUUID(),name:p.name.slice(0,48)+' (importé)'}:p);
 }
 return file.profiles.length;
}
