import assert from 'node:assert/strict';
import {make,series} from './exercises.mjs';
import {grade,sum,gcd,lcm,outsideSquare} from './maths.mjs';
import {pilots,inventory,lookup} from './catalog.mjs';
import {search} from './search.mjs';
import {createProfile,importProfiles,serialize,load,save} from './storage.mjs';
import {start,submit,advance} from './session.mjs';

assert.equal(pilots.length,5);assert.equal(new Set(inventory.map(p=>p.id)).size,inventory.length);
for(const p of inventory)for(const id of [...p.requirements,...p.related])assert.ok(lookup[id]);
for(const [query,id] of [['calcul avec des moins','relatifs'],['mettre au meme denominateur','fractions'],['ENLEVER LES PARENTHÈSES','distributivite'],['REGLE DE TROIS','proportionnalite'],['trouver le côté d’un triangle rectangle','pythagore']])
 assert.equal(search(query)[0].id,id);
assert.equal(search('hexadécimal').length,0);
for(const query of ['1/2 + 1/3','1/2+1/3','comment additionner 1/2 et 1/3'])assert.equal(search(query)[0].id,'fractions');
assert.deepEqual(search('123 456'),[]);
const ladder=make('pythagore',4,17);
assert.match(ladder.prompt,/sommet d’un mur vertical de 7 m.*à 2 m.*sol horizontal/);
assert.ok(grade(ladder,'7,28'));
assert.ok(!grade(ladder,'7,27'));

assert.deepEqual(sum(1,2,1,3),{num:5,den:6,n1:3,n2:2,g:1});
assert.equal(gcd(12,18),6);assert.equal(lcm(4,6),12);
assert.equal(grade({kind:'number',answer:[5,6]},'10/12'),true);
assert.equal(grade({kind:'number',answer:[5,6]},'5/0'),false);
assert.equal(grade({kind:'number',answer:[1,2],irreducible:true},'2/4'),false);
assert.equal(grade({kind:'number',answer:[1,2],irreducible:true},'1/2'),true);
assert.equal(grade({kind:'developed',answer:[-3,12]},'12 − 3x'),true);
assert.equal(grade({kind:'developed',answer:[-3,12]},'-3(x-4)'),false);
assert.equal(grade({kind:'root',answer:20},'2√5'),true);
assert.equal(grade({kind:'root',answer:20},'4,47'),false);
assert.equal(grade({kind:'root',answer:20},'sqrt(20'),false);
assert.equal(grade({kind:'round',answer:447},'4,47 m'),false);
assert.equal(grade({kind:'round',answer:447},'4,47'),true);
assert.equal(grade({kind:'round',answer:447},'4,471'),false);

let generated=0;
for(const pilot of pilots)for(let i=0;i<200;i++)for(let type=0;type<5;type++){
 const q=make(pilot.id,type,i);
 assert.ok(q.prompt&&q.explain&&typeof q.display==='string');
 assert.ok(grade(q,q.display),JSON.stringify(q));
 if(q.choices){
  assert.equal(new Set(q.choices).size,q.choices.length);
  assert.equal(q.choices.filter(c=>grade(q,c)).length,1);
 }
 generated++;
}
for(const [a,b] of [[2,2],[2,15],[15,2],[15,15]]){
 const vertices=[[0,0],[a,0],[0,-b]];
 for(const [i,j,k] of [[0,1,2],[0,2,1],[1,2,0]]){
  const p=outsideSquare(vertices[i],vertices[j],vertices[k]);
  const v=(x,y)=>[p[y][0]-p[x][0],p[y][1]-p[x][1]];
  const [dx,dy]=v(0,1),[ex,ey]=v(1,2);
  assert.equal(Math.abs(dx*ex+dy*ey),0);
  assert.equal(dx*dx+dy*dy,ex*ex+ey*ey);
  const direction=(vertices[k][0]-p[0][0])*ex+(vertices[k][1]-p[0][1])*ey;
  assert.ok(direction<0);
 }
}
const p=createProfile('Élève fictif');
start(p,'fractions','train');
p.run.input='0';assert.ok(submit(p));assert.equal(p.run.checked,false);
p.run.input=p.run.tasks[0].display;assert.ok(submit(p));assert.equal(p.records[0].status,'retry');assert.equal(submit(p),false);
const memory=new Map(),store={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
save(store,{version:1,active:p.id,profiles:[p]});assert.deepEqual(load(store).profiles[0].run,JSON.parse(JSON.stringify(p.run)));
const db={profiles:[p]};importProfiles(db,serialize([p]));assert.equal(db.profiles.length,2);assert.notEqual(db.profiles[1].id,p.id);
const verify=series('fractions','verify',2);
assert.ok(verify.every(q=>!q.choices));
start(p,'fractions','verify');
p.run.input='0';assert.ok(submit(p));assert.equal(p.run.checked,true);advance(p);
assert.equal(p.run.index,1);
console.log(inventory.length+' notions, '+generated+' exercices, équivalences exactes, variantes, carrés extérieurs et sauvegardes contrôlés.');
