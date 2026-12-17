import assert from 'node:assert/strict';
import {range,criteria,prime,factors,divisors,divisible,missing,sieveSteps,generate,series,checkProduct,written,factOptions,assess} from './engine.mjs';
import {read,write,backup,merge,newProfile} from './storage.mjs';

for(const n of range(0,9999))for(const d of criteria)assert.equal(divisible(n,d),n%d===0,[n,d]);
for(const n of range(1,500)){
 const expected=range(1,n).filter(d=>n%d===0);
 assert.deepEqual(divisors(n),expected);
 assert.equal(prime(n),expected.length===2);
 if(n<2)continue;
 const fs=factors(n);
 assert(fs.every(prime));
 assert.equal(fs.reduce((a,b)=>a*b,1),n);
 for(const product of [written(fs),written(fs,true),fs.slice().reverse().join('*')])assert(checkProduct(product,n).ok);
 assert(factOptions(n).some(p=>n%p===0));
}
assert(!prime(1));assert(prime(2));assert(!prime(49));assert(!prime(91));
assert.deepEqual(missing('42_',9),[3]);
assert.deepEqual(missing('10_',2),[0,2,4,6,8]);
for(const limit of [30,50,100]){
 const steps=sieveSteps(limit);
 const kept=steps.filter(s=>['pivot','finish'].includes(s.kind)).flatMap(s=>s.expected);
 const erased=steps.filter(s=>['one','multiples'].includes(s.kind)).flatMap(s=>s.expected);
 assert.deepEqual(kept,range(1,limit).filter(prime));
 assert.deepEqual(erased.sort((a,b)=>a-b),range(1,limit).filter(n=>!prime(n)));
}
assert(checkProduct('7 × 3 × 2²',84,'powers').ok);
assert(checkProduct('7*2*3*2',84,'expanded').ok);
assert(!checkProduct('4×21',84).ok);
assert(!checkProduct('2×2×3×7',84,'powers').ok);
assert(!checkProduct('2^2×3×7',84,'expanded').ok);
assert(!checkProduct('2^1000×3×7',84).ok);
for(const d of criteria)for(const level of [1,2,3])for(let i=0;i<75;i++){
 const config={activity:'div',level,count:5,criteria:[d]};
 const q=generate(config,i);
 if(q.kind==='find'){
  assert.equal(q.options.length,4);assert.equal(q.options.filter(v=>v%d===0).length,1);
 }
 if(q.kind==='digit')for(const x of range(0,9))assert.equal(assess(q,[x]).ok,Number(q.mask.replace('_',x))%d===0);
 if(q.kind!=='digit')assert(assess(q,q.expected).ok);
}
for(const level of [1,2,3]){
 const primes=series({activity:'prime',level,count:20});
 assert.equal(primes.length,20);
 for(const q of primes){
  assert.deepEqual(q.expected,q.options.filter(prime));
  assert.equal(new Set(q.options).size,q.options.length);
  assert(q.options.every(n=>n<=[30,100,200][level-1]));
 }
}
const profile=newProfile('AB'), db={version:1,profiles:[profile],active:profile.id};
profile.run={questions:[{kind:'factor',n:84}],i:0,results:[],attempts:1,stack:[{n:84,d:7,next:12}]};
const mem=new Map(), store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
write(store,db);assert.deepEqual(read(store),db);assert.equal(merge(db,backup([profile])),0);
assert.equal(merge(db,backup([newProfile('AB')])),1);
assert.equal(db.profiles.at(-1).name,'AB (importé)');
console.log('0–9 999 : 10 critères. 1–500 : primalité, diviseurs et produits. Cribles 30/50/100, générateurs et profils : OK.');
