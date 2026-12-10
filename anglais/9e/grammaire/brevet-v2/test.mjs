import assert from 'node:assert/strict';
import {places,scenarios,steps} from './scenarios.mjs';
import {assess,rules,norm} from './check.mjs';
import {practice} from './review.mjs';

const seen=new Set();
for(const s of scenarios){
 const all=steps(s);
 assert.equal(all.length,6);
 assert.equal(new Set(s.options).size,3);
 assert.equal(s.options.filter(room=>assess(all[4],places[room].label).ok).length,1);
 assert(s.options.includes(s.excluded));
 assert(all[3].clue.includes(places[s.target].feature)||(
  s.id==='yellow'&&all[3].clue.includes('bell')||s.id==='red'&&all[3].clue.includes('model aeroplane')||
  s.id==='green'&&all[3].clue.includes('shelf')));
 assert(!norm(all[3].clue).includes(norm(places[s.target].label)));
 assert(!norm(all[3].neutral).includes(norm(places[s.target].label)));
 assert(all[1].dialogue.includes(s.second.name));
 assert(all[2].dialogue.includes(s.third.name));
 assert(s.reason.includes(s.third.name));
 for(const actor of [s.first,s.second,s.third])seen.add(actor.name);
 for(const t of all){
  assert(assess(t,t.model).ok,t.model);
  if(t.neutral)assert(!norm(t.neutral).includes(norm(t.model)),t.neutral);
 }
 const mistake=steps(s,s.excluded)[5];
 assert(assess(mistake,mistake.model).ok,'Le rapport peut décrire le lieu choisi indépendamment du score de déduction');
 for(const code of Object.keys(rules))for(const phase of [0,1,2])for(const stage of [2,3]){
  const r=practice(code,scenarios.indexOf(s),0,phase,stage);
  assert(r.check(r.t.model),r.t.model);
  if(r.options)assert(r.options.filter(r.check).length===1,JSON.stringify(r.options));
 }
}
assert.equal(seen.size,12);
const [past,what,negative,where,room,report]=steps(scenarios[0]);
for(const [t,text,expected] of [
 [past,'found','ok'],
 [past,' Leo found the folder. ','ok'],
 [past,'Yesterday, Leo found the folder.','ok'],
 [past,'Leo find the folder.','past'],
 [what,'What did you do with it?','ok'],
 [what,'What did you did with it?','base'],
 [negative,'She did not bring it to the computer room.','ok'],
 [negative,'Maya didn’t took the folder to the computer room.','base'],
 [where,'Where did you place the blue folder?','ok'],
 [where,'Where did you putted the folder?','base'],
 [where,'Where you did put it?','order'],
 [where,'When did you put it?','word'],
 [where,'Where does you put it?','auxiliary'],
 [where,'Where did Sam put it?',null],
 [room,'The computer room','meaning'],
 [report,'Leo found the folder. Sam put it in the workshop.','ok'],
 [report,'Leo found the folder and Sam placed it in the workshop.','ok'],
 [report,'Leo never found the folder. Sam put it in the workshop.',null],
 [report,'',null]
]){
 const outcome=assess(t,text);
 assert.equal(outcome.ok?'ok':outcome.code,expected,text);
}
console.log('4 scénarios, 12 témoins, 24 étapes, indices, formulations et revanche : OK');
