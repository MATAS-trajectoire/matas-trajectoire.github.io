import assert from 'node:assert/strict';
import {compare,calculate,decimal,fraction,inverse,parse,pgdc,ppmc,reduce,rounded,simplify} from './rationnels.mjs';
import {activities,divisors,grade,remediation,series} from './engine.mjs';
import {generate,problem} from './generator.mjs';
import {figure} from './figures.mjs';
import {createRun,submit,advance,silent} from './session.mjs';
import {profile,backup,fresh,merge} from './storage.mjs';

const eq=(a,b)=>assert.equal(compare(a,b),0);
for(const [a,b] of [['2/3','8/12'],['1/2','50/100'],['3/4','0,75'],['3/4','75 %'],['5/4','1.25'],['5/4','125%'],['0.125','1/8']])eq(parse(a).value,parse(b).value);
assert.notEqual(compare(parse('1/3').value,parse('0,33').value),0);
assert.equal(decimal([1,3]).text,'0,(3)');
assert.equal(decimal([1,6]).text,'0,1(6)');
assert.equal(fraction(rounded([1,6],2)),'17/100');
assert.equal(fraction(reduce([48,72])),'2/3');
assert.equal(fraction(simplify([36,48],6)),'6/8');
assert.equal(fraction(reduce([36,48])),'3/4');
assert.equal(pgdc(7,13),1n);
assert.equal(ppmc(8,12),24n);
assert.equal(fraction(reduce([0,12])),'0/1');
assert.equal(compare([3,4],[5,8]),1);
assert.equal(compare([7,4],[1,1]),1);
assert.equal(compare([-3,4],[-1,2]),-1);
for(const [op,a,b,res] of [
 ['+',[1,2],[1,3],[5,6]],['−',[5,6],[1,4],[7,12]],['−',[1,4],[3,4],[-1,2]],
 ['×',[2,3],[3,4],[1,2]],['×',[6,7],[14,15],[4,5]],['÷',[2,3],[5,7],[14,15]],['÷',[3,4],[1,4],[3,1]]
])eq(calculate(op,a,b),res);
eq(calculate('+',[1,2],calculate('×',[3,4],[2,3])),[1,1]);
for(const x of ['','abc','1/','1/0','3/4/5','1 2','2x2','NaN','1e3'])assert.equal(parse(x),null,x);
assert.throws(()=>calculate('÷',[1,2],[0,1]));
assert.throws(()=>inverse([0,1]));
assert.throws(()=>reduce([1,0]));
assert.deepEqual(divisors([48,72]),[2,3,4,6,8,12,24]);
const parts=x=>(x.match(/class="part/g)??[]).length,filled=x=>(x.match(/class="part filled"/g)??[]).length;
const a=figure({type:'disque',n:3,d:8});assert.equal(parts(a),8);assert.equal(filled(a),3);
const b=figure({type:'quadrillage',n:5,d:12});assert.equal(parts(b),12);assert.equal(filled(b),5);
assert.equal(filled(figure({type:'quadrillage',n:6,d:12})),6);
const c=figure({type:'rectangle',n:7,d:4,units:2});assert.equal(parts(c),8);assert.equal(filled(c),7);
const axis=figure({type:'droite',d:4,units:2},{point:5,interactive:true});assert.match(axis,/data-value="5"[^>]*aria-pressed="true"/);
assert.ok(grade({kind:'paint',fig:{d:12,units:1},answer:5},{cut:12,picked:[0,9,5,6,7]}).ok);
assert.ok(grade({kind:'paint',fig:{d:12,units:1},answer:6},{cut:12,picked:[1,2,3,4,5,6]}).ok);
assert.ok(!grade({kind:'paint',fig:{d:12,units:1},answer:6},{cut:12,picked:[1,1,2,3,4,5]}).ok);
assert.ok(grade({kind:'plot',answer:5},5).ok);
assert.ok(grade({kind:'text',form:'exact',answer:[6,8]},'6/8').ok);
assert.ok(!grade({kind:'text',form:'exact',answer:[6,8]},'3/4').ok);
assert.ok(grade({kind:'text',form:'fraction',answer:[1,2]},'50/100').ok);
assert.ok(!grade({kind:'text',form:'reduced',answer:[1,2]},'2/4').ok);
assert.ok(!grade({kind:'text',form:'decimal',answer:[1,3]},'0,33').ok);
assert.ok(!grade({kind:'text',form:'decimal',answer:[17,100]},'0,16').ok);
assert.ok(grade({kind:'text',unit:'l',answer:[1,2]},'500 mL').ok);
assert.ok(grade({kind:'text',unit:'CHF',answer:[60,1]},'60 CHF').ok);
assert.ok(grade({kind:'text',answer:[-3,4]},'− 3 / 4').ok);
assert.ok(grade({kind:'stages',a:[1,2],b:[1,3],answer:[5,6]},['12','6','4','5/6']).ok);
assert.ok(!grade({kind:'stages',a:[1,2],b:[1,3],answer:[5,6]},['5','2','3','5/6']).ok);
eq(problem(0,3,8,3).answer,[9,1]);
eq(problem(1,3,4,6).answer,[24,1]);
eq(problem(2,3,4,20).answer,[60,1]);
eq(problem(5,2,3,40).answer,[40,1]);
eq(problem(7,1,3,20).answer,[20,1]);

function solution(q){
 if(q.kind==='paint')return {cut:q.fig.d,picked:Array.from({length:q.answer},(_,i)=>i)};
 if(q.kind==='simplify')return {current:q.answer,history:[{value:q.answer}]};
 if(q.kind==='stages')return [String(q.common),String(q.a[0]*q.common/q.a[1]),String(q.b[0]*q.common/q.b[1]),fraction(q.answer)];
 if(q.kind==='convert')return q.fields.map(f=>f.expected);
 if(q.kind==='stack')return q.answer.map(String);
 if(q.kind==='text'){
  if(q.form==='integer')return String(q.answer[0]);
  if(q.form==='decimal')return decimal(q.answer).text;
  if(q.form==='percent')return decimal(calculate('×',q.answer,[100,1])).text+' %';
  return fraction(q.answer);
 }
 return q.answer;
}
let seed=11;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
let total=0;
for(const activity of Object.keys(activities))for(let level=1;level<=8;level++)for(let index=0;index<100;index++){
 const q=generate(activity,level,index,{blind:index%4===0,negative:index%3===0?'oui':undefined},random);
 if(q.choices)assert.equal(q.choices.length,new Set(q.choices).size);
 if(q.kind==='choice')assert.ok(q.choices.includes(q.answer));
 if(q.activity==='oeil'&&q.kind==='choice')assert.equal(q.choices.length,4);
 assert.ok(grade(q,solution(q)).ok,JSON.stringify(q));
 total++;
}
for(let i=1;i<=8;i++)assert.ok(series({mode:'parcours',level:i}).length>=5);
assert.equal(series({mode:'diagnostic'}).length,24);
const p=profile('Recette'),t=series({activity:'oeil',random}).slice(0,1);
const r=createRun('libre','oeil',1,t);
r.draft.answer='autre';assert.ok(submit(p,r));assert.ok(!r.draft.done);
const restored=JSON.parse(JSON.stringify(r));restored.draft.answer=solution(t[0].steps[0]);
assert.ok(submit(p,restored));assert.equal(restored.results[0].status,'retry');assert.equal(submit(p,restored),false);
const u=createRun('ultime','oeil',1,t);u.draft.answer='autre';assert.ok(silent(u));submit(p,u);assert.ok(u.draft.done);assert.equal(u.draft.attempts,1);
const reviewTasks=remediation(p.pending.lecture);
assert.equal(reviewTasks.length,5);
const rev=createRun('review','oeil',1,reviewTasks,{reviewKey:'lecture'});
for(let i=0;i<5;i++){assert.equal(silent(rev),i>=2);rev.draft.answer=solution(reviewTasks[i].steps[0]);assert.ok(submit(p,rev));advance(p,rev);}
assert.ok(!p.pending.lecture);
const paint=generate('peintre',4,0,{type:'quadrillage'},random);
const painting=createRun('ultime','peintre',4,[{level:4,steps:[paint]}]);
painting.draft.answer={cut:paint.fig.d,picked:[]};
assert.ok(submit(p,painting));
assert.equal(painting.results[0].fig.n,6);
const plot={...generate('peintre',6,1,{type:'droite'},random),answer:5};
const plotting=createRun('ultime','peintre',6,[{level:6,steps:[plot]}]);
plotting.draft.answer=1;
assert.ok(submit(p,plotting));
assert.equal(plotting.results[0].fig.n,5);
p.run=restored;
const state=fresh(),copy=JSON.parse(JSON.stringify(backup([p])));
assert.equal(merge(state,copy),1);assert.deepEqual(state.profiles[0],copy.profiles[0]);assert.equal(merge(state,copy),0);
console.log(total+' exercices générés vérifiés · cas de référence, formes imposées, tentatives, remédiation et sauvegarde.');

for(const mode of ['libre','ultime']){
 for(const [level,inputs] of [[3,[['5',true],['5/1',true],['4',false],['1/0',false]]],
                              [6,[['5',false],['5/1',true],['4',false],['1/0',false]]]]){
  const values=[0,0,0,.3];
  const q=generate('diviser',level,1,{blind:mode==='ultime'},()=>values.shift()??0);
  assert.equal(q.math,'1/5');
  assert.equal(q.prompt,level===6?'Écris l’inverse sous forme de fraction.':'Écris l’inverse de la fraction.');
  for(const [answer,ok] of inputs){
   const p=profile('Inverse');
   const r=createRun(mode,'diviser',level,[{activity:'diviser',level,steps:[q]}]);
   r.draft.answer=answer;assert.ok(submit(p,r));
   assert.equal(r.draft.result.ok,ok);
   assert.equal(r.draft.done,ok||mode==='ultime');
  }
  if(level===3)assert.ok(grade({...q,form:'fraction'},'5').ok);
 }
}
console.log('Inverse de 1/5 : valeur et forme vérifiées dans les deux modes.');
