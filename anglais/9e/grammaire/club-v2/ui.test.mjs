import assert from 'node:assert/strict';
import {cases,task} from './content.mjs';

class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.events={};this.dataset={};this.classList={add(){},remove(){}};this.value='';this.textContent='';}
  append(...items){this.children.push(...items);}
  prepend(...items){this.children.unshift(...items);}
  replaceChildren(...items){this.children=items;}
  get lastElementChild(){return this.children.at(-1);}
  addEventListener(type,callback){this.events[type]=callback;}
  setAttribute(){}
  focus(){}
  querySelectorAll(tag){return flatten(this).filter(n=>n.tagName===tag);}
}
const flatten=node=>[node,...node.children.filter(x=>typeof x==='object').flatMap(flatten)];
const root=new Element('main'), map=new Map();
globalThis.document={querySelector:()=>root,createElement:tag=>new Element(tag)};
globalThis.localStorage={getItem:key=>map.get(key),setItem:(key,value)=>map.set(key,value)};
globalThis.window={addEventListener(){}};
globalThis.confirm=()=>false;
await import('./app.mjs');
const all=()=>flatten(root);
const byText=text=>all().find(n=>n.textContent===text);
const get=tag=>all().find(n=>n.tagName===tag);
function click(text){
 const b=byText(text);assert(b,'Bouton absent : '+text);
 assert(!b.disabled);b.events.click({currentTarget:b,preventDefault(){}});
}
function type(value){
 const form=get('form'), field=form.children[0];
 field.value=value;form.events.submit({preventDefault(){}});
}
const snapshot=()=>JSON.parse([...map.values()][0]);
const current=()=>cases[snapshot().last];
function finishStory(withError){
 click('Commencer la mission');
 const c=current();
 if(withError)click(c.person.name+' '+c.target.base+' '+c.target.object+'.');
 click(task(c,0).model);click('Continuer');
 const tokens=task(c,1).model.slice(0,-1).split(' ');
 for(const token of [...tokens,'?']){
  const b=all().find(n=>n.tagName==='button'&&n.textContent===token&&!n.disabled);
  assert(b);b.events.click({currentTarget:b});
 }
 get('form').events.submit({preventDefault(){}});
 click('Continuer');type(task(c,2).model);click('Continuer');
 const club=all().find(n=>n.tagName==='button'&&n.textContent===c.target.label);
 club.events.click({currentTarget:club});click('Continuer');
 type(task(c,4).model);click('Voir mon bilan');
 assert(byText('MISSION COMPLETE!'));
}
finishStory(true);
assert.equal(Object.keys(snapshot().pending).length,1);
click('Prendre ma revanche');
assert(byText('Je comprends'));click('Continuer');
const correct=all().filter(n=>n.tagName==='button'&&n.className==='option').find(n=>cases.some(c=>task(c,0).model===n.textContent));
click(correct.textContent);click('Continuer');
type('test');click('Continuer');assert(byText('Je comprends'));
click('Continuer');
const retry=all().filter(n=>n.tagName==='button'&&n.className==='option').find(n=>cases.some(c=>task(c,0).model===n.textContent));
click(retry.textContent);click('Continuer');
const reviewPrompt=all().find(n=>n.textContent.startsWith('Écris la phrase en anglais.'));
const target=cases.find(c=>reviewPrompt.textContent.includes(c.person.name+' '));
type(task(target,0).model);click('Voir mon bilan');
assert(byText('Revanche réussie !'));assert.equal(Object.keys(snapshot().pending).length,0);

function finishUltimate(wrong){
 click(byText('Retenter le Mode ultime')?'Retenter le Mode ultime':'Mode ultime');
 assert(!byText('Explique-moi'));assert(!byText('Aide-moi avec les mots'));
 click('Quitter l’épreuve');assert(byText('MODE ULTIME'));
 const c=current();
 const chosen=wrong?c.other:c.target;
 for(let i=0;i<5;i++){
  if(i===3)click(chosen.label);
  else type(wrong&&i===2?'tennis club':task(c,i,chosen).model);
  assert(byText('Réponse enregistrée.'));
  assert(!byText('Valider'));
  click(i===4?'Voir mon bilan':'Continuer');
 }
 assert(byText(wrong?'3 / 5':'5 / 5'));
}
finishUltimate(false);
finishUltimate(true);
assert.equal(snapshot().ultimate,1);
assert.equal(snapshot().missions,1);
click('Retenter le Mode ultime');globalThis.confirm=()=>true;click('Quitter l’épreuve');assert(byText('À toi de mener l’enquête !'));
console.log('Enquête, clics, revanche et nouvel essai, ultime 5/5 et 3/5, abandon : OK (DOM simulé)');
