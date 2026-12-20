export const key='scool:maitres-des-fractions:1';
export const fresh=()=>({version:1,active:null,profiles:[]});
export const profile=name=>({id:crypto.randomUUID(),name,records:[],pending:{},level:1,run:null});
export function read(storage){
 try {const data=JSON.parse(storage.getItem(key)); if(data?.version===1&&Array.isArray(data.profiles))return data;} catch {}
 return fresh();
}
export function write(storage,data){storage.setItem(key,JSON.stringify(data));}
export const backup=profiles=>({app:key,version:1,profiles});
const dict=v=>v&&typeof v==='object'&&!Array.isArray(v);
export function merge(data,backupFile){
 if(backupFile?.app!==key||backupFile.version!==1||!Array.isArray(backupFile.profiles)||!backupFile.profiles.length||
 !backupFile.profiles.every(p=>p&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=60&&typeof p.id==='string'&&
 Array.isArray(p.records)&&p.records.every(dict)&&dict(p.pending)&&Number.isInteger(p.level)&&p.level>=1&&p.level<=8&&
 (p.run===null||(dict(p.run)&&Array.isArray(p.run.tasks)&&p.run.tasks.length&&dict(p.run.draft)&&Array.isArray(p.run.results)&&
 Number.isInteger(p.run.index)&&Number.isInteger(p.run.step)&&p.run.tasks.every(t=>Array.isArray(t?.steps)&&t.steps.every(q=>q?.activity&&q?.kind)))))){
  throw Error('Cette sauvegarde n’est pas compatible avec Les maîtres des fractions.');
 }
 let count=0;
 for(const incoming of backupFile.profiles){
  if(data.profiles.some(p=>JSON.stringify(p)===JSON.stringify(incoming)||p.importCopy===JSON.stringify(incoming)))continue;
  const conflict=data.profiles.some(p=>p.id===incoming.id||p.name===incoming.name);
  data.profiles.push(conflict?{...incoming,id:crypto.randomUUID(),name:incoming.name.slice(0,48)+' (importé)',importCopy:JSON.stringify(incoming)}:incoming);
  count++;
 }
 return count;
}
