import assert from 'node:assert/strict';
import {bank} from './forms.mjs';
import {activities,times,series,grade,normalize,display} from './engine.mjs';
import {newProfile,backup,merge,noteError,read,write} from './storage.mjs';

const verbs=Object.keys(bank), people=[0,1,2,3,4,5], all=times.map((_,i)=>i);
assert.equal(verbs.length,86);
assert.deepEqual([9,10,11].map(y=>verbs.filter(v=>bank[v].year===y).length),[46,32,8]);
assert.equal(times.length,15);
const config={verbs,times:all,people,count:20};
let slots=0,answers=0;
for(const v of verbs){
 const forms=bank[v].forms;
 assert.equal(forms.length,15);
 for(const [t,section] of forms.entries()){
  for(const [p,list] of section.entries()){
   if(!list.length)continue;
   slots++;answers+=list.length;
   assert(list.every(text=>typeof text==='string'&&text.trim()===text&&text.length>0));
   assert.equal(new Set(list).size,list.length);
   if(t===12)assert([1,3,4].includes(p));
   if(v==='falloir'&&t<12)assert.equal(p,2);
  }
 }
}
const contains=(v,t,p,form)=>assert(bank[v].forms[t][p].includes(form),[v,t,p,form]);
contains('prendre',2,5,'prirent');
contains('écrire',2,3,'écrivîmes');
contains('haïr',0,3,'haïssons');
contains('descendre',4,5,'sont descendus');
contains('sortir',4,2,'est sorti');
contains('devoir',14,2,'dus');
contains('pouvoir',0,0,'puis');
contains('payer',0,0,'paye');
contains('essayer',3,0,'essayerai');
contains("s'asseoir",0,0,"m'assieds");
contains("s'asseoir",0,0,"m'assois");
contains("s'asseoir",12,1,'assieds-toi');
contains("s'écrier",4,0,'me suis écrié');
contains('se laver',11,2,'se soit lavé');
for(const [type] of activities){
 const list=series(config,type);
 assert.equal(list.length,20,type);
 assert.equal(new Set(list.map(q=>q.v+'|'+q.t+'|'+q.p+'|'+Boolean(q.female))).size,20);
 if(type==='memo')assert.equal(new Set(list.map(q=>normalize(q.target))).size,20);
 for(const q of list)for(const [i,s] of q.steps.entries()){
  assert(grade(q,i,s.answers[0]).ok);
  if(s.options){
   assert.equal(new Set(s.options).size,s.options.length);
   assert.equal(s.options.filter(value=>grade(q,i,value).ok).length,1);
  }
  if(s.tiles)assert(s.answers[0].split(' ').every(t=>s.tiles.includes(t)));
 }
}
const third={verbs:['falloir','écrire'],times:[2],people:[2,5],count:20};
const list=series(third,'write');
assert.equal(list.length,3);
assert(list.every(q=>q.t===2&&[2,5].includes(q.p)&&third.verbs.includes(q.v)));
assert.equal(series({...third,verbs:['falloir'],people:[5]},'write').length,0);
assert.equal(series(third,'puzzle').length,0);
const feminine=series({verbs:['partir'],times:[5],people:[2,5],count:20},'puzzle').find(q=>q.female&&q.p===2);
assert.equal(display(feminine),'elle était partie');
assert(grade(feminine,0,['était','partie']).ok);
assert.equal(grade(feminine,0,['était','parti']).type,'accord');
assert.equal(grade(feminine,0,['avait','partie']).type,'auxiliaire');
const sc=series({verbs:["s'asseoir"],times:[0],people:[0],count:5},'write')[0];
assert(grade(sc,0,'  M’ASSIEDS ').ok);
const accent=series({verbs:['écrire'],times:[2],people:[3],count:5},'write')[0];
assert(!grade(accent,0,'ecrivimes').ok);
const storage=new Map(), testStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
const p=newProfile('AB'), other=newProfile('CD');
p.run={questions:list,i:0,results:[],attempts:1};
noteError(p,list[0],'temps');
const db={profiles:[p,other],active:p.id,version:1};
write(testStorage,db);assert.deepEqual(read(testStorage),db);
assert.equal(merge(db,backup([p])),0);
const sameName=newProfile('AB');
assert.equal(merge(db,backup([sameName])),1);
assert.equal(db.profiles.at(-1).name,'AB (importé)');
assert.throws(()=>merge(db,{app:'other'}));
console.log(`${verbs.length} verbes, ${times.length} temps, ${slots} positions et ${answers} réponses de base contrôlées, neuf activités et sauvegarde : OK.`);
