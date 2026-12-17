export const key='scool:maitres-du-temps:1';
const identifier=()=>crypto.randomUUID();
export const newProfile=name=>({id:identifier(),name,configurations:[],records:[],difficulties:{},run:null,review:null});
export function read(storage){
 try{
  const data=JSON.parse(storage.getItem(key));
  if(data?.version===1&&Array.isArray(data.profiles))return data;
 }catch{}
 return {version:1,active:null,profiles:[]};
}
export const write=(storage,data)=>storage.setItem(key,JSON.stringify(data));
export const backup=profiles=>({app:'scool-maitres-du-temps',version:1,profiles});
function validProfile(p){
 return p&&typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=60&&typeof p.id==='string'&&
  /^[a-zA-Z0-9-]+$/.test(p.id)&&Array.isArray(p.configurations)&&Array.isArray(p.records)&&
  p.difficulties&&typeof p.difficulties==='object'&&!Array.isArray(p.difficulties)&&
  (p.run===null||(Array.isArray(p.run?.questions)&&Number.isInteger(p.run.i)&&Array.isArray(p.run.results)));
}
export function merge(data,input){
 if(input?.app!=='scool-maitres-du-temps'||input.version!==1||!Array.isArray(input.profiles)||
  !input.profiles.length||!input.profiles.every(validProfile))throw Error('Cette sauvegarde est incompatible.');
 let count=0;
 for(const incoming of input.profiles){
  const duplicateBackup=data.profiles.some(p=>{
   if(JSON.stringify(p)===JSON.stringify(incoming))return true;
   if(p.importedFrom?.id!==incoming.id||p.importedFrom?.name!==incoming.name)return false;
   const {importedFrom,...rest}=p;
   return JSON.stringify({...rest,id:incoming.id,name:incoming.name})===JSON.stringify(incoming);
  });
  if(duplicateBackup)continue;
  const duplicate=data.profiles.some(p=>p.id===incoming.id||p.name===incoming.name);
  const profile=duplicate?{...incoming,id:identifier(),name:incoming.name.slice(0,49)+' (importé)',importedFrom:{id:incoming.id,name:incoming.name}}:incoming;
  data.profiles.push(profile);count++;
 }
 return count;
}
export const difficultyKey = (q,type)=>[q.v,q.t,q.p,Boolean(q.female),type].join('|');
export function noteError(profile,q,type){
 const k=difficultyKey(q,type);
 const previous=profile.difficulties[k];
 profile.difficulties[k]={q:{v:q.v,t:q.t,p:q.p,female:Boolean(q.female)},type,activity:q.type,count:(previous?.count??0)+1};
}
