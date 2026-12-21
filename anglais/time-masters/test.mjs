import assert from 'node:assert/strict';
import {activities,deck,grade,normalize,questions,series} from './engine.mjs';
import {irregular,regular} from './verbs.mjs';
import {advance,daily,dueDate,difficultyKey,run,submit} from './progress.mjs';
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
assert.equal(p.pending[difficultyKey('base-did',negative)].q.source,source);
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

const {stories}=await import('./expansion.mjs');
const {interviewGroups}=await import('./interviews.mjs');
const {remediation,revisionKeys,passed}=await import('./progress.mjs');
const mainPast=questions('story');
assert.equal(mainPast.length,150);
for(const v of irregular)assert.ok(mainPast.some(q=>q.verb===v.id),v.id);
assert.ok(questions('experience').length>=100);
assert.equal(questions('time').length,60);
assert.ok(questions('pastRepair').length+questions('perfectRepair').length>=60);
assert.equal(interviewGroups.length,20);
assert.equal(interviewGroups.reduce((n,g)=>n+g.items.length,0),80);
for(const [name,tense,lines] of stories){
 const tasks=series([tense==='past'?'story':'experience'],5,{story:name});
 assert.equal(tasks.length,lines.length);
 assert.deepEqual(tasks.map(q=>q.order),[0,1,2,3,4]);
}
for(const group of interviewGroups){
 const tasks=series(['quick'],5,{interview:group.name});
 assert.equal(tasks.length,4);
 assert.ok(tasks.every(q=>q.context===group.context));
 assert.deepEqual(tasks.map(q=>Boolean(q.fields[0].choices)),[true,false,true,false]);
}
const target=series(['story'],30,{verbs:['go'],type:'irréguliers'});
assert.ok(target.length<30&&target.every(q=>q.verb==='go'));
assert.equal(new Set(target.map(q=>q.source)).size,target.length);
assert.ok(questions('story',{type:'réguliers'}).every(q=>regular.some(v=>v.id===q.verb)));
for(const q of questions('right')){
 assert.equal(q.fields[0].choices.length,4);
 for(const answer of q.fields[0].choices)assert.ok(irregular.some(v=>v.forms[1].includes(answer))||answer==='broke',answer);
}
assert.equal(questions('magic').find(q=>q.source.includes('bell')).source,'The bell has ___ rung. It’s time to go back to class.');
for(const v of regular)for(const q of questions('ed',{written:true,rules:[v.rule]}).filter(q=>q.verb===v.id&&q.prompt.startsWith('Corrige')))
 assert.ok(!v.forms[1].includes(q.source));
const distinctions=newProfile('Test V2');
for(const [base,bad] of [['go','goed'],['buy','buyed']]){
 const q=questions('collector',{written:true,verbs:[base]}).find(q=>q.source===base&&q.skill==='irregular');
 distinctions.run=run('libre',[q]);distinctions.run.draft.answer=[bad];submit(distinctions);
 assert.equal(distinctions.pending[difficultyKey('irregular',q)].answer[0],bad);
 assert.ok(remediation(distinctions.pending[difficultyKey('irregular',q)],'irregular').every(x=>x.verb===base));
}
assert.equal(Object.keys(distinctions.pending).length,2);
const legacy={...distinctions,pending:{irregular:{...Object.values(distinctions.pending)[0],skill:undefined}}};
const legacyCopy={profiles:[]};merge(legacyCopy,backup([legacy]));
assert.equal(Object.values(legacyCopy.profiles[0].pending)[0].skill,'irregular');
assert.equal(Object.keys(legacyCopy.profiles[0].pending).length,1);
const went=questions('experience').find(q=>q.verb==='go'&&q.fields[0].valid[0]==='has gone');
assert.deepEqual(grade(went,['have went']).issues,['aux','participle']);
assert.deepEqual(revisionKeys(went),['go:participle']);
assert.deepEqual(revisionKeys(target[0]),['go:past']);
assert.equal(passed({activity:'collector',records:[{status:'auto',production:false}]}),false);
assert.equal(passed({activity:'collector',records:[{status:'auto',production:true}]}),true);
const writtenRepair=questions('perfectRepair',{written:true}).find(q=>q.source==='She has wrote three emails today.');
assert.ok(grade(writtenRepair,['She has written three emails today.']).ok);
assert.ok(!grade(writtenRepair,['wrote']).ok);
console.log('V2 : volumes, couverture des 88 verbes, récits, témoignages, sélections, réparation écrite, migration et difficultés distinctes.');
for(const id of ['story','builder','experience','collector','ed','right']){
 for(const q of questions(id,{format:'choice'})){
  for(const f of q.fields){
   assert.equal(f.choices.length,4);
   assert.equal(new Set(f.choices.map(normalize)).size,4);
   assert.equal(f.choices.filter(c=>f.valid.some(v=>normalize(v)===normalize(c))).length,1);
  }
 }
}
console.log('Contrôle exhaustif des QCM de six banques : quatre propositions distinctes et une seule réponse valide.');
