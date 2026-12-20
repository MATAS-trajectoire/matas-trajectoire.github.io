import assert from 'node:assert/strict';
import {contexts,transformations,traps,normalize,tokenize} from './corpus.mjs';
import {activities,bank,series,grade,remediation,explain,reportedSkill} from './engine.mjs';
import {createRun,submit,advance,silent} from './session.mjs';
import {profile,fresh,backup,merge} from './storage.mjs';
const get=id=>transformations.find(t=>t.id===id);
const reference=[
 ['p1-0-2','Le petit chat noir dort sur le canapé.','Les petits chats noirs dorment sur le canapé.'],
 ['p2-0-1','Un sportif courageux termine la course.','Une sportive courageuse termine la course.'],
 ['p3-0-3','Le jeune acteur talentueux est très applaudi.','Les jeunes actrices talentueuses sont très applaudies.'],
 ['p4-0-1','Un artiste célèbre travaille dans le quartier.','Une artiste célèbre travaille dans le quartier.'],
 ['o1-0-2','Le cheval blanc galope.','Les chevaux blancs galopent.'],
 ['x1-0-2','La lettre que Léa a écrite est longue.','Les lettres que Léa a écrites sont longues.'],
];
for(const [id,source,answer] of reference){
 const t=get(id);
 assert.equal(t.source,source);
 assert.equal(t.answer,answer);
}
assert.deepEqual(get('p4-0-1').changed,[0]);
assert.equal(traps.find(t=>t.id==='t1').from,'Les feuilles de cet arbre');
assert.equal(traps.find(t=>t.id==='t2').from,'Le chien des voisins');
assert.equal(traps.find(t=>t.id==='t3').from,'Les enfants');
assert.equal(traps.find(t=>t.id==='t9').from,'Les fenêtres de la vieille maison');
assert.ok(get('x4-0-2').graph.some(g=>g.from==='maison'&&g.to.length===2));
assert.deepEqual(get('x1-0-2').tokens.filter(t=>['avoir','attribut'].includes(t.role)).map(t=>t.word),['écrites','longues']);
const unique=new Set();
for(const t of transformations){
 assert.ok(t.changed.length&&t.source!==t.answer,t.id);
 for(const i of t.changed)assert.notEqual(normalize(t.a[i]),normalize(t.b[i]),t.id);
 for(const g of t.graph)assert.ok(g.to.every(i=>i>=0&&i<t.b.length),t.id);
 for(const word of [...t.a,...t.b])assert.ok(word&&word!=='undefined',t.id);
 const key=t.source+' → '+t.answer;
 assert.ok(!unique.has(key),key);
 unique.add(key);
}
for(const t of traps)assert.equal(tokenize(t.source)[t.position],t.correct,t.id);
const correct=q=>q.kind==='fields'?Object.fromEntries(q.ids.map((id,i)=>[i,q.t.b[id]])):q.kind==='select'&&q.none&&!q.answer.length?'none':q.answer;
let checked=0;
for(const activity of Object.keys(activities))for(const blind of [false,true])for(const t of bank(activity,6,blind))for(const q of t.steps){
 assert.ok(grade(q,correct(q)).ok,q.id);checked++;
}
const q=bank('grande').find(t=>t.id==='grande-p1-0-2').steps[0];
const partial=grade(q,'Les  petits chats noirs dort sur le canapé');
assert.deepEqual(partial.problems,['verbe']);
assert.equal(partial.details.filter(x=>!x.ok).length,1);
assert.ok(explain(q,partial).includes('3e personne du pluriel'));
assert.ok(grade(q,'les petits chats noirs dorment sur le canapé').ok);
assert.ok(grade(q,'Les chats dorment').unaligned);
assert.ok(grade(q,'Les petits chats noirs dorment sous le canapé').problems.includes('stable'));
const single=bank('piege').find(t=>t.id==='piege-t3').steps[0];
const row={id:'test',activity:'piege',base:'p-test',steps:[single]};
const p=profile('Test'),r=createRun('libre','piege',5,[row]);
r.draft.answer=single.options.find(([id])=>id!==single.answer)[0];
assert.ok(submit(p,r));assert.ok(!r.draft.done);
const restored=JSON.parse(JSON.stringify(r));
restored.draft.answer=single.answer;assert.ok(submit(p,restored));
assert.equal(restored.results[0].status,'retry');assert.equal(submit(p,restored),false);
const negative=createRun('libre','piege',5,[row]);
negative.draft.answer=single.options.find(([id])=>id!==single.answer)[0];
submit(p,negative);submit(p,negative);assert.equal(negative.results[0].status,'fail');assert.equal(submit(p,negative),false);
const blind=createRun('ultime','piege',5,[row]);assert.ok(silent(blind));blind.draft.answer=single.answer;submit(p,blind);assert.equal(blind.draft.attempts,1);
for(let i=1;i<=6;i++)assert.equal(series({mode:'parcours',level:i}).length,5);
for(let i=0;i<30;i++)assert.equal(series({mode:'diagnostic'}).length,22);
const tasks=remediation(p.pending.donneur);assert.equal(new Set(tasks.map(t=>t.base)).size,4);
const review=createRun('review','piege',5,tasks,{reviewKey:'donneur'});
for(let i=0;i<4;i++){assert.equal(silent(review),i>=2);review.draft.answer=correct(tasks[i].steps[0]);submit(p,review);advance(p,review);}
assert.ok(!p.pending.donneur);
p.run=restored;
const state=fresh();assert.equal(merge(state,backup([p])),1);assert.equal(merge(state,backup([p])),0);
const sources=new Set([...contexts.map(c=>c.defaultSource),...traps.map(t=>t.source)]);
console.log(sources.size+' phrases de référence distinctes · '+transformations.length+' transformations dirigées distinctes · '+checked+' tâches corrigées sur les deux modes.');
console.log(Object.fromEntries(Object.keys(activities).map(k=>[k,bank(k).length])));

const domino=bank('domino',1)[0];
const writing=bank('grande',1)[0];
assert.equal(domino.steps[0].skill,'changements');
assert.ok(domino.skills.includes('changements')&&!domino.skills.includes('transformation'));
assert.equal(writing.steps[0].skill,'transformation');
const legacy={...domino,steps:[{...domino.steps[0],skill:'transformation'}]};
const historic={skill:'transformation',activity:'domino',status:'auto'};
assert.equal(reportedSkill(historic),'changements');
assert.equal(historic.skill,'transformation');
const resumed=createRun('libre','domino',1,[legacy]);
resumed.draft.answer=legacy.steps[0].answer;
assert.ok(submit(p,resumed));
assert.equal(resumed.results[0].skill,'changements');
assert.equal(resumed.results[0].status,'auto');
