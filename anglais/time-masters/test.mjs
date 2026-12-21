import assert from 'node:assert/strict';
import {activities,deck,grade,normalize,questions,series} from './engine.mjs';
import {irregular,regular} from './verbs.mjs';
import {advance,daily,dueDate,run,submit} from './progress.mjs';
import {backup,merge,newProfile} from './storage.mjs';

assert.equal(irregular.length,88);
assert.equal(new Set(irregular.map(v=>v.id)).size,88);
assert.deepEqual(Array.from({length:11},(_,i)=>irregular.filter(v=>v.family===i).length),[6,12,9,10,6,10,4,16,5,4,6]);
for(const [id,accepted] of [['burn','burned'],['learn','learned'],['dream','dreamed'],['get','gotten'],['bear','borne']]){
 assert.ok(irregular.find(v=>v.id===id).forms[2].includes(accepted));
}
assert.equal(irregular.find(v=>v.id==='read').forms.flat().join('/'),'read/read/read');
assert.deepEqual(regular.find(v=>v.id==='travel').forms[1],['travelled','traveled']);
assert.equal(normalize('She didn’t go!'),'she did not go');

let generated=0;
for(let iteration=0;iteration<15;iteration++){
 for(const [id] of activities.filter(a=>a[0]!=='memory')){
  for(const q of series([id],20,{written:iteration%2===0})){
   assert.ok(q.fields.length);
   assert.ok(grade(q,q.fields.map(f=>f.valid[0])).ok);
   for(const f of q.fields.filter(f=>f.choices)){
    const normalized=f.choices.map(normalize);
    assert.equal(normalized.length,new Set(normalized).size,JSON.stringify(q));
    assert.equal(normalized.filter(x=>f.valid.map(normalize).includes(x)).length,1);
   }
   generated++;
  }
 }
 for(const mode of ['past','participle','past-participle','translation','triple']){
  const cards=deck(10,mode);
  assert.equal(cards.length,mode==='triple'?30:20);
  assert.equal(new Set(cards.map(c=>c.label+c.text)).size,cards.length);
 }
}
const p=newProfile('Élève fictif');
const negative=questions('transform')[0], source=negative.source;
p.run=run('libre',[negative]);
p.run.draft.answer=["She didn’t went to school yesterday."];
assert.equal(submit(p),true);
assert.equal(p.run.draft.done,false);
assert.equal(p.pending['base-did'].q.source,source);
const imported={profiles:[]};
assert.equal(merge(imported,backup([p])),1);
assert.deepEqual(imported.profiles[0].run,p.run);
merge(imported,backup([p]));
assert.notEqual(imported.profiles[0].id,imported.profiles[1].id);
p.run.draft.answer=["She did not go to school yesterday."];
assert.equal(submit(p),true);
assert.equal(submit(p),false);
assert.equal(p.records.at(-1).status,'retry');
advance(p);
assert.ok(p.run.complete);
assert.equal(daily(p).length,5);
assert.equal(dueDate(p.records),p.records.at(-1).at);

const build=questions('builder').find(q=>q.source.startsWith('Emma'));
assert.deepEqual(grade(build,['have','done']).issues,['aux']);
assert.deepEqual(grade(build,['has','did']).issues,['participle']);
const reply=questions('quick',{written:true}).find(q=>q.source==='Have you finished the project?');
assert.equal(grade(reply,['Yes, we have.']).ok,true);
assert.deepEqual(grade(reply,['Yes, you have.']).issues,['short-pronoun']);
// The prompt must identify the intended pronoun without giving away yes/no
// outside the interview. Keep the same evidence in silent assessments.
for(const quick of [undefined,'interview','guided','recognition','written']){
 const items=questions('quick',{quick,written:quick==='written'});
 const names=['Maya','Noah','Alex','Eli','Mila'];
 for(const name of names){
  const item=items.find(q=>q.source.split(' ')[1]===name);
  assert.ok(item?.context.startsWith(name+' est '),`${quick}: ${name} needs pronoun context`);
 }
 const eli=items.find(q=>q.source==='Was Eli on the school bus at eight?');
 assert.equal(grade(eli,quick==='guided'?['he','was']:['Yes, he was.']).ok,true);
 assert.equal(grade(eli,quick==='guided'?['she','was']:['Yes, she was.']).ok,false);
 if(quick&&quick!=='interview')assert.equal(eli.context,'Eli est le frère de Nora.');
 else assert.match(eli.context,/Eli was on the school bus at eight\./);
}

for(const q of questions('story').filter(q=>q.verb==='be')){
 assert.ok(grade(q,q.fields.map(f=>f.valid[0])).ok);
 assert.equal(grade(q,[q.fields[0].valid[0]==='was'?'were':'was']).ok,false);
}
const repair=questions('pastRepair')[0];
p.run=run('ultime',[repair,build]);p.run.draft.answer=['saw'];
submit(p);advance(p);
assert.equal(p.run.tasks.length,2);
p.run.draft.answer=['have','did'];submit(p);
assert.ok(p.run.draft.done);
assert.equal(submit(p),false);
console.log(`${generated} questions générées contrôlées, 75 plateaux, sauvegardes et règles d’évaluation.`);
