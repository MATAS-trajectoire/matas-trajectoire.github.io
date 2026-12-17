import assert from 'node:assert/strict';
import {range,divisors,prime} from './engine.mjs';
import {pgdc,ppmc,commonDivisors,selectedExponents,commonSeries,assessCommon,reviewConfig,issueText} from './commons.mjs';
const expectations=[[[4,6],12,2],[[18,24],72,6],[[24,36],72,12],[[48,60],240,12],[[7,11],77,1],
 [[12,12],12,12],[[6,24],24,6],[[1,15],15,1],[[4,6,10],60,2]];
for(const [values,m,d] of expectations){assert.equal(ppmc(...values),m);assert.equal(pgdc(...values),d);}
const product=map=>Object.entries(map).reduce((n,[p,e])=>n*Number(p)**e,1);
for(const a of range(1,150))for(const b of range(1,150)){
 const g=pgdc(a,b),m=ppmc(a,b);
 assert(a%g===0&&b%g===0&&m%a===0&&m%b===0);
 assert.equal(g*m,a*b);assert.equal(g,pgdc(b,a));assert.equal(m,ppmc(b,a));
 assert.deepEqual(commonDivisors([a,b]),divisors(a).filter(d=>b%d===0));
 assert.equal(product(selectedExponents([a,b],'ppmc')),m);
 assert.equal(product(selectedExponents([a,b],'pgdc')),g);
}
assert.throws(()=>pgdc(0,2),RangeError);
assert.throws(()=>ppmc(Number.MAX_SAFE_INTEGER,2),RangeError);
for(const activity of ['ppmc','pgdc','mixed','hunt'])for(const level of [1,2,3]){
 const modes=activity==='hunt'?['both','open','common','multiples','divisors']:activity==='mixed'?['mixed']:['visual','guided','factors','decompose','free','context','compare'];
 for(const mode of modes){
  const config={activity,level,count:20,method:mode,topic:mode,arity:3};
  const list=commonSeries(config);
  assert.equal(list.length,20,[mode,level]);
  for(const q of list)for(const step of q.steps){
   const expected=step.product?step.product===1?'1':Object.entries(selectedExponents([step.product],'ppmc')).map(([p,e])=>p+'^'+e).join('×'):
    step.fields?Object.fromEntries(step.fields.map(({id,answer})=>[id,String(answer)])):
    step.entry?step.expected.join(' '):step.expected;
   assert(assessCommon(step,expected).ok,[mode,step]);
   if(step.options&&activity==='hunt'&&step.multi){
    const values=step.key.startsWith('hunt-c')?q.values:q.values.slice(0,1);
    const trueSet=step.options.filter(n=>values.every(v=>step.key.endsWith('multiple')?n%v===0:v%n===0));
    assert.deepEqual(step.expected.slice().sort((a,b)=>a-b),trueSet.sort((a,b)=>a-b));
   }
   if(step.options&&!step.multi)assert.equal(step.options.filter(candidate=>assessCommon(step,[candidate]).ok).length,1);
   if(step.visual?.type==='lines')assert(step.visual.values.every(v=>v>0));
  }
 }
}
const rule={expected:[6],key:'hunt-multiple',rule:{values:[6],property:'multiple',count:1}};
assert(assessCommon(rule,'0').ok);
assert(assessCommon(rule,'48').ok);
assert(!assessCommon(rule,'7').ok);
const divs={expected:[1,2,3,6],key:'hunt-cdivisor'};
assert(assessCommon(divs,'6, 3 ; 1 2').ok);
assert(!assessCommon(divs,'6 3 1 2 2').ok);
assert(!assessCommon(divs,'6 3 1 0').ok);
for(const key of Object.keys(issueText)){
 const config=reviewConfig(key,null);
 const [q]=commonSeries(config);
 assert(q?.steps.some(s=>s.key===key),key);
 assert(commonSeries(config,[q]).length===1);
}
for(const operation of ['ppmc','pgdc']){
 const list=commonSeries({activity:operation,method:'factors',ultimate:true,arity:3,level:3,count:20});
 assert(list.every(q=>q.steps.length===1&&!q.steps[0].visual&&q.steps[0].entry==='number'));
}
console.log('22 500 paires, neuf cas de référence, 7 modes, remédiations et réponses équivalentes : OK.');
