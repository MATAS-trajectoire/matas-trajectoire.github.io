import assert from 'node:assert/strict';
import {families,unit,decimal,convert,compare,positions,spelling} from './conversion.mjs';
import {make,series,valid} from './exercises.mjs';
import {estimation,problems} from './banks.mjs';
import {fresh,prepare,start,submit,advance,backup,merge} from './state.mjs';
import {search} from '../grand-atlas/search.mjs';
import {series as atlasSeries} from '../grand-atlas/exercises.mjs';
import {grade} from '../grand-atlas/maths.mjs';

let conversions=0,questions=0;
const examples=[
 ['longueur','3,45','m','cm','345'],['masse','0,07','kg','g','70'],['capacite','1250','mL','L','1,25'],
 ['longueur','8','cm','m','0,08'],['longueur','0,004','km','m','4'],['masse','2,005','kg','g','2005'],
 ['longueur','3500','m','km','3,5'],['masse','1','t','kg','1000'],['masse','1','q','kg','100']
];
for(const [family,value,a,b,expected] of examples)assert.equal(convert(decimal(value),unit(family,a),unit(family,b)),expected);
assert.equal(unit('capacite','ml').symbol,'mL');
assert.deepEqual(decimal('1 000'),decimal('1000'));assert.equal(decimal('1.000,5'),null);
for(const [family,f] of Object.entries(families)){
 assert.ok(estimation[family].length);assert.ok(problems[family].length);
 for(const a of f.units)for(const b of f.units)for(const n of ['0','3','008','0,004','2,005','3.50','0.000001','1250','3500','90,090','000.000','1,00000100']){
  const d=decimal(n),converted=convert(d,a,b);
  assert.equal(compare(decimal(convert(decimal(converted),b,a)),d),0);
  for(const middle of f.units){
   assert.equal(convert(decimal(convert(d,a,middle)),middle,b),converted);
   conversions++;
  }
  const cells=positions(d,a,b,f.units);
  const position=cells.findIndex(c=>c.power===b.power)+1;
  assert.equal(spelling(cells.map(c=>c.digit||'0').join(''),position),converted);
 }
 for(const a of ['estimer','problemes','tableau','virgule','convertir','unite','comparer','reparer'])for(let i=0;i<160;i++){
  const q=make(family,a,i),response=q.kind==='table'?Object.fromEntries(q.cells.map(c=>[c.power,c.digit])):q.kind==='comma'?q.point:q.answer;
  assert.ok(valid(q,response),JSON.stringify(q));
  if(q.kind==='choice'){
   assert.equal(q.choices.length,new Set(q.choices).size);
   assert.equal(q.choices.filter(c=>valid(q,c)).length,1);
  }
  questions++;
 }
 const atlas=atlasSeries('convertir-'+family,'verify',5);
 assert.equal(atlas.length,4);assert.ok(atlas.every(q=>grade(q,q.answer)));
}
const diagnostic=series({family:'mixte',count:24},10,'diagnostic');
assert.equal(diagnostic.length,48);
for(const id of Object.keys(families))assert.equal(diagnostic.filter(q=>q.family===id).length,8);
for(const [q,id] of [['3,5 m en cm','longueur'],['250 g en kg','masse'],['750 mL en L','capacite']])assert.equal(search(q)[0].id,'convertir-'+id);
const p=fresh('Test'),config={family:'masse',activity:'convertir',count:5,level:3};
start(p,config,'libre',prepare(p,config,'libre'));
p.run.input='0';submit(p);assert.equal(p.run.checked,false);assert.equal(Object.keys(p.pending).length,1);
p.run.input=p.run.tasks[0].answer;submit(p);assert.equal(p.run.results[0].status,'retry');assert.equal(submit(p),false);advance(p);
const db={profiles:[p]};merge(db,backup([p]));assert.equal(db.profiles.length,2);assert.notEqual(db.profiles[1].id,p.id);
start(p,config,'ultime',prepare(p,config,'ultime'));p.run.input='0';submit(p);assert.equal(p.run.checked,true);assert.equal(submit(p),false);
console.log(conversions+' conversions directes/composées, '+questions+' questions et validation des profils, du tableau et de l’Atlas.');

const tube=make('masse','problemes',13);
assert.equal(tube.prompt,'Une éprouvette vide pèse 120 g. Une fois remplie, elle pèse 420 g. Quelle est la masse de son contenu ?');
assert.ok(valid(tube,'300 g'));
assert.ok(!valid(tube,'420 g'));

const extension=[
 ['aire','2,35','m²','cm²','23500'],['aire','0,08','ha','m²','800'],
 ['aire','1','ca','m²','1'],['aire','1','a','m²','100'],
 ['volume','2,35','m³','cm³','2350000'],['volume','450','cm³','dm³','0,45'],
 ['pont','750','mL','dm³','0,75'],['pont','1,2','m³','L','1200'],
 ['pont','250','cm³','mL','250'],['pont','3,5','L','dm³','3,5']
];
for(const [family,value,a,b,expected] of extension){
 const from=unit(family,a),to=unit(family,b),parsed=decimal(value);
 assert.equal(convert(parsed,from,to),expected);
 assert.ok(valid({family,kind:'number',unit:b,answer:expected},expected+' '+b));
 const cells=positions(parsed,from,to,families[family].units,families[family].width);
 assert.equal(spelling(cells.map(c=>c.digit||'0').join(''),cells.findIndex(c=>c.power===to.power)+1),expected);
}
assert.equal(search('2,35 m² en cm²')[0].id,'convertir-aire');
assert.equal(search('2,35 m³ en cm³')[0].id,'convertir-volume');
assert.equal(search('750 mL en dm³')[0].id,'convertir-pont');
assert.equal(valid({family:'volume',kind:'number',unit:'dm³',answer:'2350'},'2 350 dm^3'),true);
assert.equal(valid({family:'volume',kind:'number',unit:'dm³',answer:'2350'},'2 350 dm²'),false);
for(let i=0;i<600;i++){
 const q=make('pont','pont',i);
 assert.ok(valid(q,q.answer));
 if(q.from)assert.notEqual(unit('pont',q.from).side,unit('pont',q.to).side);
}
