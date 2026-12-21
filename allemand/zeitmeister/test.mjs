import assert from 'node:assert/strict';
import {original,additions} from './source.mjs';
import {verbs,byId,displayForm} from './verbs.mjs';
import {activities,grade,match,memoryDeck,questions,series} from './engine.mjs';
import {advance,core,createRun,daily,submit} from './progress.mjs';
import {backup,load,merge,newProfile,persist} from './storage.mjs';

assert.deepEqual(verbs.slice(0,100).map(v=>v.id),original.map(([id])=>id));
assert.deepEqual(verbs.slice(100).map(v=>v.id),additions.map(([id])=>id));
assert.equal(verbs.length,130);
assert.equal(new Set(verbs.map(v=>v.id)).size,130);
assert.equal(verbs.filter(v=>v.particle).length,36);
assert.equal(verbs.filter(v=>v.type==='modal').length,6);
for(const v of verbs){
 assert.ok(v.fr);
 assert.equal(v.present.length,6);assert.equal(v.past.length,6);
 for(const f of [...v.present,...v.past,v.part])assert.match(f,/^[a-zäöü]+$/);
}
const cited=[
 ['sein','ist','war','gewesen','bist'],['haben','hat','hatte','gehabt','hast'],
 ['werden','wird','wurde','geworden','wirst'],['fahren','fährt','fuhr','gefahren','fährst'],
 ['nehmen','nimmt','nahm','genommen','nimmst'],['lesen','liest','las','gelesen','liest'],
 ['mitbringen','bringt mit','brachte mit','mitgebracht','bringst mit'],
 ['vorbereiten','bereitet vor','bereitete vor','vorbereitet','bereitest vor'],
 ['aufstehen','steht auf','stand auf','aufgestanden','stehst auf'],
 ['können','kann','konnte','gekonnt','kannst'],['wollen','will','wollte','gewollt','willst'],
 ['müssen','muss','musste','gemusst','musst'],['dürfen','darf','durfte','gedurft','darfst'],
 ['mögen','mag','mochte','gemocht','magst'],['sollen','soll','sollte','gesollt','sollst'],
 ['verstehen','versteht','verstand','verstanden','verstehst'],
 ['studieren','studiert','studierte','studiert','studierst'],
 ['arbeiten','arbeitet','arbeitete','gearbeitet','arbeitest']
];
for(const [id,present,past,part,second] of cited){
 const v=byId[id];
 assert.equal(displayForm(v,'present',2),present,id);
 assert.equal(displayForm(v,'past',2),past,id);
 assert.equal(v.part,part,id);
 assert.equal(displayForm(v,'present',1),second,id);
}
assert.equal(byId.schaffen.variants[0].part,'geschaffen');
assert.ok(questions('perfekt').some(q=>q.verb==='schaffen'&&q.fields[1].valid[0]==='geschaffen'));
for(const id of ['stehen','sitzen','liegen'])assert.deepEqual(byId[id].aux,['haben','sein']);
const fahren=questions('aux',{verbs:['fahren']});
assert.deepEqual(fahren.map(q=>q.fields[0].valid),[['ist'],['hat'],['seid']]);
assert.ok(match('  Ich heiße Nora. ','Ich heisse Nora'));
assert.ok(match('Er schließt das Fenster.','Er schliesst das Fenster.'));
assert.ok(!match('Maße','Masse'));
assert.ok(!match('faehrt','fährt'));
assert.ok(questions('klammer').some(q=>q.fields[0].valid[0]==='Ich habe gestern arbeiten müssen.'));
const first=series(['formen'],30,{verbs:['aufstehen']});
assert.equal(first.length,1);
assert.deepEqual(first[0].fields.map(f=>f.valid[0]),['stand auf','aufgestanden']);
assert.ok(questions('partikel',{verbs:['mitbringen']}).every(q=>q.verb==='mitbringen'));
assert.equal(questions('maschine',{time:'future'}).every(q=>q.prompt.includes('Futur I')),true);
let total=0;
for(let i=0;i<16;i++){
 for(const id of [...core,'geschichte','interview']){
  for(const q of series([id],26)){
   assert.ok(grade(q,q.fields.map(f=>f.valid[0])).every(Boolean));
   for(const f of q.fields.filter(f=>f.options)){
    assert.equal(new Set(f.options).size,f.options.length);
    assert.equal(f.options.filter(x=>f.valid.some(y=>match(x,y))).length,1);
   }
   if(q.tokens)assert.ok(grade(q,[q.fields[0].valid[0]]).every(Boolean));
   total++;
  }
 }
 const deck=memoryDeck();
 assert.equal(deck.length,12);
 assert.equal(new Set(deck.map(x=>x.id)).size,12);
}
const p=newProfile('Élève fictif');
p.run=createRun('libre',first);
p.run.draft.answers=['stand auf','geaufstanden'];
assert.ok(submit(p));
assert.deepEqual(p.run.draft.locked,[true,false]);
assert.equal(p.run.draft.done,false);
p.run.draft.answers[1]='aufgestanden';
assert.ok(submit(p));
assert.equal(p.records[0].status,'retry');
assert.ok(!submit(p));advance(p);
const db={version:1,active:p.id,profiles:[p]};
const memory=new Map(),storage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
persist(storage,db);assert.deepEqual(load(storage),db);
const imported={profiles:[]};assert.equal(merge(imported,backup(db.profiles)),1);
assert.deepEqual(imported.profiles[0],p);
merge(imported,backup(db.profiles));assert.notEqual(imported.profiles[0].id,imported.profiles[1].id);
p.run=createRun('ultime',first);p.run.draft.answers=['stand vor','aufgestanden'];
assert.ok(submit(p));assert.ok(p.run.draft.done);assert.ok(!submit(p));
assert.ok(daily(p).length<=5);
assert.equal(activities.length,19);
console.log(`130 verbes, 36 séparables, ${total} questions générées et 16 plateaux Memory. Formes de référence, variantes, reprises et sauvegardes vérifiées.`);
const {storyTexts,interviews,contexts}=await import('./contexts.mjs');
assert.equal(storyTexts.length,15);
assert.equal(interviews.length,20);
for(const [name] of storyTexts){
 const tasks=series(['geschichte'],5,{story:name});
 assert.equal(tasks.length,5);
 assert.deepEqual(tasks.map(q=>q.order),[0,1,2,3,4]);
 for(const q of tasks){
  const v=byId[q.verb];
  assert.ok(v.present.includes(q.fields[0].valid[0]),q.source);
  if(q.fields[1])assert.equal(q.fields[1].valid[0],v.particle);
  assert.equal((q.source.match(/___/g)??[]).length,q.fields.length);
 }
}
for(const [name,context,evidence] of interviews){
 const tasks=series(['interview'],5,{story:name});
 assert.equal(tasks.length,evidence.length);
 assert.ok(tasks.every(q=>q.context===context&&q.fields[0].options.length===4));
}
assert.ok(contexts.every(c=>byId[c.id]));
console.log('Les 15 récits et les 20 fiches d’interview ont des renvois et des réponses structurées valides.');
