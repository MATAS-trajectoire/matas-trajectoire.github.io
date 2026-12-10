import assert from 'node:assert/strict';
import {scenes,people,activities,question,questions} from './data.mjs';
import {assess,answerChoices} from './check.mjs';
import {key,load,save} from './state.mjs';

const stable=a=>[...a];
const make=(id,action,kind='write')=>question(scenes[0],[{person:people[id],action:activities[action]}],3,kind);
const photo=make('lina','photo'), model=make('leo','model'), voice=make('sam','guitar','voice');
for(const [q,text,result] of [
 [photo,'She is taking photos.','ok'],
 [photo,"She's taking pictures.",'ok'],
 [make('noah','cycle'),"Noah's cycling",'ok'],
 [photo,'Lina’s taking pictures.','ok'],
 [photo,'Noah’s taking pictures.',null],
 [photo,'Lina is taking photographs.','ok'],
 [photo,'  SHE   IS  TAKING photos !  ','ok'],
 [photo,'He is taking photos.','pronoun'],
 [photo,'She taking photos.','missing'],
 [photo,'She are taking photos.','auxiliary'],
 [photo,'She is take photos.','ing'],
 [photo,'She is takeing photos.','spelling'],
 [photo,'Is she taking photos?','order'],
 [photo,'She taking is photos.','order'],
 [photo,'She is taking cars.','words'],
 [photo,'She is playing chess.','observe'],
 [photo,'She is not taking photos.',null],
 [photo,'',null],
 [voice,"I'm playing guitar.",'ok'],
 [voice,'I is playing the guitar.','auxiliary'],
 [model,'He is building a model plane.','ok']
]){
 const verdict=assess(q,text);
 assert.equal(verdict.ok?'ok':verdict.code,result,text);
}
const seen=new Set();
for(const scene of scenes){
 assert.equal(scene.actors.length,6);
 for(const a of scene.actors){seen.add(a.person.id);assert(a.x>0&&a.x<100&&a.y>0&&a.y<100);}
 for(const ultimate of [false,true]){
  const items=questions(scene,ultimate,stable);
  assert.equal(items.length,9);
  if(!ultimate)assert.deepEqual(items.map(q=>q.level),[1,1,1,2,2,2,3,3,3]);
  assert(items.some(q=>q.aux==='am'));
  assert(items.some(q=>q.aux==='are'));
  for(const q of items){
   assert(assess(q,q.answer).ok,q.answer);
   assert.equal(answerChoices(q,stable).filter(a=>assess(q,a).ok).length,1);
   assert(q.actors.every(a=>a.action===q.action));
   if(q.pronoun==='They'){
    const [one,two]=q.actors;
    assert(assess(q,two.person.name+' and '+one.person.name+" are "+q.action.ing+' '+q.action.object).ok);
    assert(assess(q,"They're "+q.action.ing+' '+q.action.object).ok);
   }
  }
 }
}
assert.equal(seen.size,12);
const map=new Map(), storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const state=load(storage);state.pending.auxiliary={scene:'parc',action:'photo',pronoun:'She'};state.completed=1;
save(storage,state);assert.deepEqual(load(storage),state);
assert.deepEqual([...map.keys()],[key]);
console.log('3 scènes, 12 personnages, 54 questions, grammaire, équivalences et stockage isolé : OK');
