import assert from 'node:assert/strict';
import {corpus,contrasts,lookup,surface,functions} from './corpus.mjs';
import {activities,catalog,grade,normalize,createSeries,reviewPool,ultimateBuilderClues,ultimateBuilderPrompt,ultimateBuilderFeedback} from './engine.mjs';
import {transformations} from './transformations.mjs';
import {createRun,submit,advance} from './session.mjs';
import {fresh,profile,backup,merge,read,write} from './storage.mjs';

assert.equal(new Set(corpus.map(p=>normalize(p.text))).size,corpus.length);
for(const p of corpus){
 assert.ok(p.verbs.length&&p.groups.some(g=>g.role==='s'),p.id);
 for(const g of p.groups){
  assert.ok(functions[g.role]&&g.words.length>0,p.id+': '+surface(p,g));
  if(g.parent!==null)assert.ok(p.groups[g.parent].start<=g.start&&p.groups[g.parent].end>=g.end);
 }
}
for(const [a,r,b,t] of contrasts){
 const x=lookup[a],y=lookup[b];
 assert.equal(normalize(surface(x,x.groups.find(g=>g.role===r))),normalize(surface(y,y.groups.find(g=>g.role===t))));
 assert.notEqual(r,t);
}
for(const name of Object.keys(activities))for(let level=1;level<=6;level++){
 for(const task of catalog(name,level))for(const q of task.steps){
  if(q.kind==='manual')continue;
  assert.ok(grade(q,q.kind==='write'?q.answer[0]:q.answer).ok,q.id);
  if(q.options&&q.kind!=='write')for(const id of Array.isArray(q.answer)?q.answer:[q.answer])assert.ok(q.options.some(pair=>pair[0]===id),q.id);
 }
}
const ultimateBuild = catalog('batisseur',1,true);
for(const {steps:[q]} of ultimateBuild){
 const clues=ultimateBuilderClues(q);
 assert.equal(clues.subject,q.options[0][1]);
 assert.ok(clues.infinitive);
 assert.notEqual(clues.infinitive,q.options[1][1]);
 assert.equal(grade(q,q.answer[0]).ok,true);
 assert.equal(grade(q,clues.subject+' '+clues.infinitive).ok,false);
}
const maya=ultimateBuild.find(({steps:[q]})=>q.options[0][1]==='Maya').steps[0];
assert.equal(ultimateBuilderPrompt(maya),'Écris la phrase en conjuguant le verbe au présent.');
assert.match(ultimateBuilderFeedback(maya,'  MAYA hésiter. '),/3e personne du singulier.*hésite/);
assert.equal(ultimateBuilderFeedback(maya,'Lina hésiter'),'');
assert.equal(ultimateBuilderFeedback(maya,'Maya hésite'),'');
const oiseaux=ultimateBuild.find(({steps:[q]})=>q.options[0][1]==='Deux oiseaux').steps[0];
assert.match(ultimateBuilderFeedback(oiseaux,"Deux oiseaux s'envoler"),/3e personne du pluriel/);
for(let level=2;level<=6;level++)for(const {steps:[q]} of catalog('batisseur',level,true)){
 const values=ultimateBuilderClues(q).cards.map(([id])=>id);
 const expected=q.options.map(([id])=>id);
 assert.notDeepEqual(values,expected);
 assert.notDeepEqual(values,[...expected].reverse());
 assert.deepEqual([...values].sort(),[...expected].sort());
 assert.deepEqual(ultimateBuilderClues(JSON.parse(JSON.stringify(q))).cards.map(([id])=>id),values);
}
const q=catalog('tri',2).flatMap(t=>t.steps).find(q=>q.answer==='d');
const tasks=[{id:q.id,activity:'tri',steps:[q]}];
const p=profile('Test'), r=createRun('libre','tri',2,tasks);
r.draft.answer='s';assert.ok(submit(p,r,q));assert.equal(r.draft.attempts,1);
const restored=JSON.parse(JSON.stringify(r));
restored.draft.answer='i';assert.ok(submit(p,restored,q));assert.ok(restored.draft.done);
restored.draft.answer='d';assert.equal(submit(p,restored,q),false);
assert.equal(restored.results[0].status,'fail');
assert.ok(reviewPool(Object.values(p.pending)[0]).every(t=>t.steps[0].options.some(([k])=>k==='s')));
const retry=createRun('libre','tri',2,tasks);
retry.draft.answer='s';submit(p,retry,q);retry.draft.answer='d';submit(p,retry,q);
assert.equal(retry.results[0].status,'retry');
const aided=createRun('libre','tri',2,tasks);
aided.draft.answer='d';aided.draft.help=true;submit(p,aided,q);assert.equal(aided.results[0].status,'help');
const test=createRun('ultime','tri',2,tasks);
test.draft.answer='i';submit(p,test,q);assert.equal(test.draft.attempts,1);advance(p,test);assert.ok(test.complete);
assert.equal(createSeries({mode:'diagnostic'}).length,20);
for(let level=1;level<=6;level++)assert.ok(createSeries({mode:'parcours',level}).length>=5);
const store=new Map(), storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
p.run=retry;
const state=fresh();assert.equal(merge(state,backup([p])),1);assert.equal(merge(state,backup([p])),0);
write(storage,state);assert.deepEqual(read(storage),JSON.parse(JSON.stringify(state)));
assert.throws(()=>merge(state,{app:'scool:maitres-des-mots:1'}));
console.log(corpus.length+' phrases · '+contrasts.length+' contrastes · '+transformations.length+' manipulations · '+catalog('batisseur',6).length+' constructions et complétions · '+catalog('analyseur',6).length+' analyses.');
