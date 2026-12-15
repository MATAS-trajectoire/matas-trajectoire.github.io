import assert from 'node:assert/strict';
import {counts,labs,grammar,modes,levels,sentences,camPairs,oddities,repairs,transformations,serialize} from './bank.mjs';
import {answers,session,evaluate,candidates,hunt,issue,repair,lab,normalize,keys} from './engine.mjs';
import {empty,load,save,note,summary,diagnosis} from './progress.mjs';
import {practice} from './review.mjs';

assert(counts.phrases>=250&&counts.classements>=150&&counts.caméléons>=60&&counts.intrus===32&&counts.réparations>=80);
assert(new Set(labs.map(x=>x.classes.join(''))).size>=50);
assert.equal(new Set(sentences.map(s=>s.text)).size,sentences.length);
for(const s of sentences){
 assert(s.text.endsWith('.'));
 assert.equal(s.tokens.filter(t=>t.fused&&t.c).length,0);
 assert(s.tokens.every(t=>typeof t.text==='string'&&(!t.c||grammar[t.c])));
}
assert.deepEqual(hunt(sentences[250],['n'],1).expected.map(i=>sentences[250].tokens[i].text),['chat','oiseaux','jardin']);
for(const p of camPairs){assert.equal(p.lines.length,2);assert.notEqual(...p.classes);assert(p.test);}
for(const e of oddities){assert.equal(e.items.filter(x=>x.c!==e.common).length,1);assert.equal(new Set(e.items.map(x=>x.line)).size,4);}
for(const e of [...repairs,...transformations]){
 const t=repair(e);assert(evaluate(t,answers(t)).ok);
 if(!e.transform&&e.bad){assert.equal(e.bad.filter((v,i)=>v!==e.correct[i]).length,1);assert(!evaluate(t,e.bad.join(' ')).ok);
  assert.equal(answers(t),e.correct.find((v,i)=>v!==e.bad[i]));
  assert(evaluate(t,'  '+answers(t).toUpperCase()+' ! ').ok);
 }else if(e.transform){assert(!t.entry.wordAnswer);assert(!evaluate(t,e.correct[1]).ok);}
}
for(const e of labs){
 const phase=lab(e,1);
 assert(evaluate(phase,e.tokens.map(t=>t.text).join(' ')).ok,e.text);
 if(e.alternate)assert(evaluate(phase,serialize(e.alternate)).ok);
 assert(evaluate(lab(e,3),'Une autre phrase.').manual);
}
for(const [id] of modes)for(let lv=1;lv<=6;lv++){
 const tests=candidates(id,lv,[]);
 assert(tests.length,[id,lv]);
 for(const t of tests){const r=evaluate(t,answers(t));assert(r.manual||r.ok,t.id);}
 for(const t of session(id,lv,[]))assert(t.classes.every(c=>levels[lv-1][1].includes(c)));
}
for(const c of keys){
 const tests=session('ultime',6,[c]);
 assert(tests.length);assert(tests.every(t=>t.classes.includes(c)));
 const automatic=tests.map(t=>evaluate(t,answers(t)));
 assert(automatic.every(x=>x.ok&&!x.manual));
}
for(let level=1;level<=6;level++){
 const imposed=session('chasseur',level,[],{cover:true});
 assert([...levels[level-1][1]].every(c=>imposed.some(t=>t.classes.includes(c))));
}
const d=session('diagnostic',6,[]);
assert.equal(d.length,18);
const records=d.map(t=>({t,result:evaluate(t,answers(t))}));
assert(keys.every(c=>diagnosis(records)[c].count===2));
assert.equal(diagnosis(records.slice(0,1))[records[0].t.classes[0]].status,'Pas encore évalué');
const st=empty(),t=d[0],c=t.classes[0];
note(st,t,{ok:false,misses:[issue(c,keys.find(k=>k!==c))]},false);
const p=Object.values(st.pending)[0],a=practice(p,1),b=practice(p,2,[a.t.id]);
assert(a.t.id!==b.t.id&&a.t.id!==t.id&&b.t.id!==t.id);
note(st,a.t,evaluate(a.t,answers(a.t)),false);
assert.equal(summary(st,c).auto,0);
assert(st.pending[p.key]);
for(const type of ['accord','construction','manipulation','intrus']){
 const c=type==='construction'?'v':type==='manipulation'?'p':'n';
 const p=practice(issue(c,null,type),2);
 assert(p.t&&evaluate(p.t,answers(p.t)).ok);
}
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
save(storage,st);assert.deepEqual(load(storage),st);
assert.equal(normalize("  L’oiseau  vole ! "), "l’oiseau vole");
console.log('Banque complète, 36 combinaisons activité/niveau, 9 ultimes ciblés, diagnostic, remédiation et stockage : OK');

import {manipulations} from './manipulations.mjs';
import {stepsFor} from './stages.mjs';
assert.equal(Object.keys(manipulations).length,60);
for(const pair of camPairs){
 const t=candidates('cameleon',6,[]).find(x=>x.pair.id===pair.id);
 const sub=stepsFor(t,false);
 assert.equal(sub.length,3);
 assert(sub.every(x=>x.kind==='single'&&evaluate(x,answers(x)).ok));
 const m=manipulations[pair.id];
 assert(pair.lines.includes(m.line)&&m.options.filter(x=>x===m.answer).length===1);
 assert.equal(new Set(m.options).size,m.options.length);
 for(const alt of m.options.filter(x=>x!==m.answer))assert(!evaluate(sub[2],alt).ok);
}
const dancer=sentences.find(s=>s.text==='La danseuse répète un pas ici.');
const adverb=hunt(dancer,['b'],3);
assert(!evaluate(adverb,[0]).ok);assert(!evaluate(adverb,[3]).ok);
assert(evaluate(adverb,adverb.expected).ok);
assert(sentences.some(s=>s.text==='Le cycliste prudent vérifie ses freins.'));
const labIssue=evaluate(lab(labs[0],0),'Texte hors structure').misses[0];
assert.equal(labIssue.type,'construction');assert.equal(labIssue.c,null);
assert(practice(labIssue,2).t);
const mismatch=issue('d','p');
const rt=practice(mismatch,2).t;
assert(rt.choices.includes('d')&&rt.choices.includes('p'));
console.log('60 manipulations en contexte, sous-étapes, danseuse, freins et diagnostics ciblés : OK');

const legacy=empty(),example=records[0].t,exampleClass=example.classes[0];
legacy.evidence[exampleClass]={old:{attempts:3,good:2,errors:1,auto:1,last:true}};
save(storage,legacy);
const migrated=load(storage);
const good=evaluate(example,answers(example));
note(migrated,example,{ok:false,misses:[issue(exampleClass)]},false,{first:true});
note(migrated,example,good,false,{first:false});
assert.equal(summary(migrated,exampleClass).auto,1);
assert(migrated.pending[issue(exampleClass).key]);
const newEvidence=Object.entries(migrated.evidence[exampleClass]).find(([id])=>id!=='old')[1];
assert.equal(newEvidence.firstAttempts,1);
assert.equal(newEvidence.firstSuccesses,0);
assert.equal(newEvidence.good,1);
console.log('Une réussite au second essai ne crédite pas la maîtrise et la sauvegarde historique est lisible : OK');
