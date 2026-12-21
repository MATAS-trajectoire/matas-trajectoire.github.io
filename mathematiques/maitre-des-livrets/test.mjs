import assert from 'node:assert/strict';
import {tables,pairs,fact,forms,family,familyFacts,distractors,factorizations,products,common,grade,strategy,explanation,isWrittenProduction} from './maths.mjs';
import {generateSeries,diagnostic,memoryDeck,progression,makeQuestion,stageTables} from './generator.mjs';
import {advance,createRun,submit,saveFirstLocks,mastery,history,daily,memoryFlip} from './progression.mjs';
import {profile,backup,merge,fresh,read,write} from './storage.mjs';
let seed=72;
const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
function value(q){
 if(q.kind==='slots')return q.slots.map(s=>String(s.answer));
 if(q.kind==='factors')return q.answer.slice(0,q.want);
 return q.answer;
}
const ids=new Set();
for(const [a,b] of pairs){
 for(const [i,form] of forms.entries()){
  const q=fact(a,b,form);
  assert.equal(q.answer,[a*b,b,a,b,a*b,a*b,a,b][i]);
  assert.equal(q.group,family(b,a));
  assert.ok(grade(q,String(q.answer)).ok);
  assert.ok(!grade(q,'0').ok);
  const nums=q.calc.replace('?',q.answer).match(/^(\d+) (×|÷) (\d+) = (\d+)$/);
  assert.ok(nums,q.calc);
  const [,x,op,y,n]=nums;
  if(op==='÷'){assert.ok(+y>0);assert.equal(+x%+y,0);assert.equal(+x/+y,+n);}
  else assert.equal(+x*+y,+n);
  for(const other of Array.from({length:144},(_,i)=>i+1).filter(n=>n!==q.answer)){
   const [first,operator,second,last]=q.calc.replace('?',other).split(' ').filter(s=>s!=='=');
   assert.notEqual(operator==='÷'?Number(first)/Number(second):Number(first)*Number(second),Number(last));
  }
  ids.add(q.id);
  assert.equal(new Set(distractors(q,rng)).size,4);
 }
 assert.equal(familyFacts(a,b).length,a===b?2:4);
}
assert.equal(pairs.length,144);assert.equal(ids.size,1152);
for(const [p,list] of [[24,[[2,12],[3,8],[4,6]]],[36,[[3,12],[4,9],[6,6]]],[144,[[12,12]]],[1,[[1,1]]]])assert.deepEqual(factorizations(p),list);
assert.deepEqual(common(4,6),[12,24,36,48]);
assert.ok(!products(7).includes(91));
const b=makeQuestion('batisseur',2,12,2,0,{level:4},rng);
assert.ok(grade(b,['12 × 2','8×3','4*6']).ok);
assert.ok(!grade(b,['2×12','12×2','4×6']).ok);
let count=0;
for(const a of ['duel','calcul','detecteur','diviseur','famille','multiples','batisseur','mixte'])for(let level=1;level<=4;level++)for(const selected of [[7],[1,12],[2,5,8],tables]){
 const questions=generateSeries({activity:a,selected,size:50,level,format:'mixte'},rng);
 assert.equal(questions.length,50);
 assert.ok(selected.every(t=>questions.some(x=>x.steps[0].table===t)));
 for(const t of questions){
  const q=t.steps[0];
  assert.ok(selected.includes(q.table)&&[q.a,q.b].includes(q.table));
  if(q.choices)assert.equal(new Set(q.choices).size,q.choices.length);
  assert.ok(grade(q,value(q)).ok,JSON.stringify(q));
  count++;
 }
}
for(let level=1;level<=8;level++){
 const questions=progression(level,rng);
 assert.ok(questions.every(t=>t.steps[0].kind==='text'));
 assert.ok(stageTables(level).every(n=>questions.some(t=>t.steps[0].table===n)));
}
assert.equal(diagnostic(rng).length,30);
for(const mode of ['mul','div','equivalent','mixte'])for(const size of [4,6,8,10])for(const selected of [[1],[7],[12],tables]){
 const deck=memoryDeck(selected,size,mode,rng);
 assert.equal(deck.length,size*2);
 assert.equal(new Set(deck.map(c=>c.value)).size,size);
 for(const card of deck){
  assert.equal(deck.filter(c=>c.value===card.value&&c.side!==card.side).length,1);
  if(card.text.includes('÷')){
   const [product,divisor]=card.text.split(' ÷ ').map(Number);
   assert.equal(product/divisor,card.value);
   assert.ok(tables.includes(divisor)&&tables.includes(card.value));
  }
 }

}
const p=profile('Recette'),date=Date.UTC(2026,0,1),q=fact(7,8),ts=[fromTask(q)];
function fromTask(q){return {id:q.id,steps:[{...q,activity:'calcul'}]};}
function record(status,now,task=q,help=false){
 const r=createRun('libre','calcul',[fromTask(task)]);
 r.draft.answer=status==='fail'?'999':task.answer;r.draft.help=help;
 assert.ok(submit(p,r,now));if(status==='fail')assert.ok(submit(p,r,now));
 return r;
}
record('auto',date);assert.equal(mastery(history(p,q.id),date).status,'learning');
record('auto',date+2000);record('auto',date+4000);assert.equal(mastery(history(p,q.id),date+4000).valid,1);
record('auto',date+86400000);record('auto',date+172800000);record('auto',date+259200000);
assert.equal(mastery(history(p,q.id),date+259200000).status,'mastered');
assert.equal(mastery(history(p,q.id),date+20*86400000).status,'due');
assert.ok(daily(p,date+20*86400000,rng).some(t=>t.id===q.id));
assert.equal(mastery(history(p,fact(7,8,'div').id),date).status,'unseen');
record('fail',date+21*86400000);assert.equal(mastery(history(p,q.id),date+21*86400000).status,'difficult');
assert.equal(record('auto',date+22*86400000,q,true).results[0].status,'help');
assert.ok(p.pending[q.id]);record('auto',date+23*86400000);assert.ok(p.pending[q.id]);
record('auto',date+24*86400000);assert.ok(!p.pending[q.id]);
const r=createRun('libre','calcul',ts);
r.draft.answer='54';assert.ok(submit(p,r));assert.equal(r.draft.done,false);
r.draft.answer='56';assert.ok(submit(p,r));assert.equal(r.results[0].status,'retry');assert.equal(submit(p,r),false);
const f=makeQuestion('famille',8,9,8,0,{level:1},rng),fr=createRun('libre','famille',[fromTask(f)]);
fr.draft.answer=['72','72','5','8'];assert.ok(submit(p,fr));saveFirstLocks(fr);
assert.deepEqual(fr.draft.locked,[true,true,false,true]);fr.draft.answer[2]='9';assert.ok(submit(p,fr));assert.equal(fr.results.length,4);
assert.equal(fr.results[0].status,'auto');assert.equal(fr.results[2].status,'retry');
const ult=createRun('ultime','mixte',ts);ult.draft.answer='54';assert.ok(submit(p,ult));assert.equal(ult.draft.tries,1);assert.ok(ult.draft.done);
for(const [correct,total,unlocked] of [[7,10,false],[8,10,true]]){
 const learner=profile('Parcours'),r=createRun('parcours','mixte',Array.from({length:total},()=>fromTask(q)),{level:1});
 for(let i=0;i<total;i++){r.draft.answer=i<correct?56:54;submit(learner,r);if(!r.draft.done)submit(learner,r);advance(learner,r);}
 assert.equal(learner.level,unlocked?2:1);
}
const deck=memoryDeck([7],4,'mixte',rng);
const mem=createRun('memory','memory',[],{memory:{deck,open:[],found:[],moves:0}});
memoryFlip(mem,deck[0].id);memoryFlip(mem,deck.find(c=>c.value!==deck[0].value).id);
assert.equal(mem.memory.found.length,0);assert.equal(mem.memory.open.length,2);
mem.memory.open=[];
for(const card of deck)if(!mem.memory.found.includes(card.id)){
 memoryFlip(mem,card.id);memoryFlip(mem,deck.find(c=>c.value===card.value&&c.id!==card.id).id);
}
assert.ok(mem.complete);
p.run=mem;
const data=fresh(),testBackup=JSON.parse(JSON.stringify(backup([p])));
assert.equal(merge(data,testBackup),1);assert.equal(merge(data,testBackup),0);
assert.equal(merge(data,backup([{...p,name:'Conflit'}])),1);
assert.equal(data.profiles.length,2);
assert.throws(()=>merge(data,backup([{...p,run:{...mem,memory:{...mem.memory,open:[999]}}}])));
let saved='';const storage={setItem:(_,value)=>{saved=value;},getItem:()=>saved};
write(storage,data);assert.deepEqual(read(storage),JSON.parse(JSON.stringify(data)));
console.log(pairs.length+' produits ordonnés, '+ids.size+' formes exactes, '+count+' questions générées, 64 configurations Memory.');
console.log('Familles, paires, reprise, deux tentatives, progression, remédiation espacée et import vérifiés.');

const detectorExamples=[
 ['ml','132 ÷ 11 = 12'],['mr','132 ÷ 12 = 11'],['mp','12 × 11 = 132'],
 ['dn','12 × 11 = 132'],['dd','132 ÷ 11 = 12'],['dq','132 ÷ 12 = 11']
];
for(const [form,calculation] of detectorExamples){
 const q={...fact(12,11,form),activity:'detecteur'};
 assert.ok(explanation(q,'Ancienne correction').endsWith(calculation+'.'));
 assert.equal(explanation({...q,activity:'mixte'},'Original'),explanation(q));
}
for(const form of ['mul','div'])assert.equal(explanation({...fact(12,11,form),activity:'mixte'},'Original'),'Original');
assert.equal(explanation({...fact(9,12,'ml'),activity:'mixte'}),
 'Pour trouver le facteur manquant, divise le produit par le facteur connu : 108 ÷ 12 = 9.');
const holes=generateSeries({activity:'mixte',selected:[12],size:6,ops:['hole'],level:4,format:'ecrit'},rng);
assert.deepEqual(holes.map(t=>t.steps[0].form),detectorExamples.map(([form])=>form));
const holeProfile=profile('Test Lenny'),holeRun=createRun('ultime','mixte',holes);
for(const [i,task] of holes.entries()){
 holeRun.draft.answer=i===0?'0':String(task.steps[0].answer);
 assert.ok(submit(holeProfile,holeRun));
 advance(holeProfile,holeRun);
}
assert.ok(holeRun.complete);
const restored=JSON.parse(JSON.stringify(holeRun)).results;
assert.equal(restored[0].status,'fail');
assert.equal(restored.filter(r=>r.status==='auto').length,5);
assert.ok(restored.every(r=>r.activity==='mixte'&&explanation(r.q,r.detail)!==r.detail));
const savedBuilder=[{activity:'batisseur',format:'factors',status:'auto'},{activity:'batisseur',format:'factors',status:'retry'},{activity:'batisseur',format:'factors',status:'help'},{activity:'duel',format:'choice',status:'auto'}];
const snapshot=JSON.stringify(savedBuilder);
assert.equal(savedBuilder.filter(isWrittenProduction).length,3);
assert.equal(savedBuilder.filter(x=>isWrittenProduction(x)&&x.status==='auto').length,1);
assert.equal(JSON.stringify(savedBuilder),snapshot);
