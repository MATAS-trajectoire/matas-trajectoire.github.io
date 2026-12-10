import assert from 'node:assert/strict';
import {cases,task,reply} from './content.mjs';
import {assess} from './check.mjs';
import {read,save,nextCase,record,resolve} from './state.mjs';
import {practice} from './review.mjs';

const find=name=>cases.find(c=>c.person.name===name);
const check=(name,i,value,want)=>{
 const r=assess(task(find(name),i),value);
 assert.equal(r.ok?'ok':r.code,want,value);
 return r;
};
for(const [name,i,value,want] of [
 ['Leo',0,'Leo plays music','ok'],['Leo',0,'plays','ok'],['Leo',0,'Leo plays music.','ok'],
 ['Leo',0,'Leo play music','agreement'],['Lina',0,'Lina take photos','agreement'],
 ['Lina',2,'Does Lina like taking photos?','ok'],['Lina',2,'  DOES   SHE like taking pictures ? ','ok'],
 ['Lina',2,'Does Lina likes taking photos?','base'],['Lina',2,'Does he like taking pictures?',null],
 ['Alex',2,'Do they like playing chess?','ok'],['Leo',2,'Do they like play music?','ing'],
 ['Leo',2,'Does they like playing music?','aux'],['Leo',4,'They like playing music.','ok'],
 ['Leo',4,'tennis club',null],['Leo',4,'',null],['Leo',4,'They like never playing music.',null],
 ['Mila',4,'They like drawing coming.','words'],['Mila',4,'They like drawing comcis.','ok'],
 ['Leo',4,'They like playing music, so the Music Club is a good choice.','ok']
])check(name,i,value,want);
assert.equal(check('Leo',4,'They like to play music.','ing').validEnglish,true);
assert.equal(cases.filter(c=>c.partner).length,6);
for(const c of cases){
 assert.equal(new Set(c.clubs).size,3);
 assert(!reply(c,true).includes(c.target.label));
 for(let i=0;i<5;i++)assert(assess(task(c,i),task(c,i).model).ok);
}
const codeList=['agreement','aux','order','base','ing','like','words','meaning'];
for(const code of codeList)for(let i=0;i<12;i++)for(let phase=0;phase<3;phase++){
 const p=practice(code,i,0,phase);
 assert(p.check(p.t.model).ok);
 assert(p.options.every(Boolean));
 assert.equal(p.options.filter(x=>p.check(x).ok).length,1);
}
const map=new Map(), storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const state=read(storage), drawn=Array.from({length:12},()=>nextCase(state,12));
assert.equal(new Set(drawn).size,12);
assert.notEqual(nextCase(state,12),drawn.at(-1));
record(state,'ing',3);record(state,'ing',4);record(state,'words',5);
assert.equal(Object.keys(state.pending).length,2);
resolve(state,'ing');save(storage,state);
assert.deepEqual(read(storage),state);
assert.equal(state.resolved.ing,true);
record(state,'ing',1);
assert.equal(state.resolved.ing,undefined);
console.log('Correction, 12 variantes, 288 exercices de revanche, rotation et données locales : OK');
