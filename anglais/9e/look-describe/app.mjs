import {motto,scenes,question,questions} from './data.mjs';
import {rules,assess,answerChoices} from './check.mjs?v=2';
import {load,save,shuffle} from './state.mjs';

const app=document.querySelector('#app');
const validation=new URLSearchParams(location.search).has('validation');
const storage=validation?sessionStorage:localStorage;
const state=load(storage);
const persist=()=>save(storage,state);
const library='../../index.html';
const portrait='grammaire/club-v2-images/';
const asset='look-describe/images/';
let run=null,review=null;
const el=(tag,text='',cls='')=>{
 const node=document.createElement(tag);
 node.className=cls;
 if(text)node.textContent=text;
 return node;
};
function button(label,handler,cls='primary'){
 const b=el('button',label,cls);
 b.type='button';
 b.addEventListener('click',handler);
 return b;
}
function link(label,href,handler){
 const node=el('a',label);node.href=href;
 if(handler)node.addEventListener('click',handler);
 return node;
}
function img(path,alt='',cls=''){
 const node=el('img','',cls);node.src=path;node.alt=alt;
 return node;
}
function shell(title,overline='LOOK & DESCRIBE · FREE TIME'){
 app.replaceChildren();
 const nav=el('nav');
 nav.append(link('Retour à la bibliothèque',library,event=>{
  if(!run&&!review)return;
  if(!confirm('Quitter cette partie ?')){event.preventDefault();return;}
  run=review=null;
 }));
 if(run||review)nav.append(button('Quitter la partie',()=>{if(confirm('Quitter cette partie ?'))home();},'quiet'));
 const header=el('header','','mast');
 header.append(el('p',overline),el('h1','What are they doing?'));
 const panel=el('section','','panel');
 const heading=el('h2',title);heading.tabIndex=-1;
 panel.append(heading);
 app.append(nav,header,panel);
 heading.focus({preventScroll:true});
 return panel;
}
function bubble(label,text,cls='',lang='fr'){
 const node=el('div','','bubble '+cls);
 if(label)node.append(el('strong',label));
 const p=el('p',text);p.lang=lang;node.append(p);
 return node;
}
function progress(host,index,total){
 const bar=el('div','','segments');
 bar.setAttribute('aria-hidden','true');
 for(let i=0;i<total;i++)bar.append(el('span','',i<index?'done':i===index?'current':''));
 host.append(el('p','Question '+(index+1)+' sur '+total,'step-count'),bar);
}
function artwork(scene){
 const frame=el('figure','','scene');
 frame.append(img(asset+scene.id+'.webp',scene.title+'. Observe les personnages et leurs gestes.'));
 for(const a of scene.actors){
  const label=el('span',a.person.name,'label');
  label.style.left=a.x+'%';label.style.top=a.y+'%';
  frame.append(label);
 }
 return frame;
}
function showScene(host,scene){
 const caption=el('div','','scene-caption');
 caption.append(el('strong',scene.title),button('Agrandir la scène',()=>{
  const dialog=el('dialog'), title=el('h2',scene.title), scroll=el('div','','zoom-scroll');
  title.id='zoom-title';dialog.setAttribute('aria-labelledby',title.id);
  scroll.append(artwork(scene));
  dialog.append(title,button('Fermer',()=>dialog.close()),scroll);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
 },'quiet'));
 host.append(caption,artwork(scene));
}
function focal(host,q){
 const row=el('div','','focal');
 for(const a of q.actors)row.append(img(portrait+a.person.id+'.webp'),el('strong',a.person.name));
 host.append(row);
 if(q.kind==='voice')host.append(el('p','Mets-toi à la place de '+q.actors[0].person.name+' et réponds en disant « je ».'));
 const prompt=el('h3',q.prompt);prompt.lang='en';host.append(prompt);
}
function helpers(q){
 const wrap=el('div','','aids');
 const grammar=el('details'), lexicon=el('details'), line=el('p','','grammar');
 for(const piece of [q.pronoun,q.aux,'verbe + -ing'])line.append(el('span',piece));
 grammar.append(el('summary','Explique-moi'),line,
  el('p',q.action.base+' → '+q.action.ing),
  el('p','Autres exemples : play → playing · dance → dancing · run → running · take → taking.'));
 lexicon.append(el('summary','Aide-moi avec les mots'),el('p',q.action.help));
 wrap.append(grammar,lexicon);
 return wrap;
}
function choiceList(host,options,onAnswer){
 const group=el('div','','choices');
 for(const value of options){
  const b=button(value,()=>onAnswer(value,b),'option');
  b.lang='en';group.append(b);
 }
 host.append(group);
}
function compose(host,q,kind,onAnswer){
 const form=el('form'), row=el('div','','template'), commands=el('div','','commands');
 const input=el(kind==='write'?'textarea':'input');
 input.lang='en';input.autocomplete='off';input.spellcheck=false;input.autocapitalize='off';
 input.setAttribute('autocorrect','off');
 input.setAttribute('aria-label',kind==='participle'?'Écris la forme en -ing':'Ta réponse en anglais');
 let value=()=>input.value;
 if(kind==='voice'){
  const aux=el('select');aux.setAttribute('aria-label','Choisis l’auxiliaire');
  for(const word of ['','am','is','are']){
   const option=el('option',word||'…');option.value=word;aux.append(option);
  }
  row.append(el('strong','I'),aux,input);input.placeholder='Écris l’activité…';
  value=()=>input.value.trim()?[q.pronoun,aux.value,input.value].join(' '):'';
 }else if(kind==='participle'){
  row.append(el('strong',q.pronoun+' '+q.aux),input,el('span',q.action.object));
  input.placeholder=q.action.base+' → …';
  value=()=>input.value.trim()?q.pronoun+' '+q.aux+' '+input.value+' '+q.action.object:'';
 }else if(kind==='tiles'){
  input.readOnly=true;input.placeholder='Construis ta phrase ici…';row.append(input);
  const tiles=el('div','','tokens');
  for(const word of shuffle(q.answer.slice(0,-1).split(' '))){
   const tile=button(word,()=>{
    input.value+=(input.value?' ':'')+word;tile.disabled=true;
   },'tile');
   tiles.append(tile);
  }
  form.append(row,tiles);
  commands.append(button('Effacer',()=>{
   input.value='';for(const tile of tiles.children)tile.disabled=false;
  },'quiet'));
 }else row.append(input);
 if(kind!=='tiles')form.append(row);
 const submit=el('button','Valider','primary');
 submit.type='submit';commands.append(submit);form.append(commands);
 form.addEventListener('submit',event=>{event.preventDefault();onAnswer(value());});
 host.append(form);
}
function home(){
 run=review=null;
 const panel=shell('Observe la scène');
 const hero=img(asset+scenes[0].id+'.webp',scenes[0].title,'hero');
 panel.prepend(hero);
 panel.append(el('p','Observe la scène. Que font nos personnages ? À toi de le dire en anglais !'));
 const steps=el('ol','','steps');
 for(const item of ['Observe · Choisis la bonne description.','Construis · Assemble ta phrase.','Décris · Écris seul ou seule.'])steps.append(el('li',item));
 panel.append(steps);
 actions(panel,true);
}
function actions(host,isHome=false){
 const row=el('div','','look-actions');
 row.append(button(isHome?'Commencer l’activité':'Nouvelle activité',()=>start(false)));
 const b=button(isHome?'Ma revanche':'Prendre ma revanche',startReview,'secondary');
 b.disabled=!Object.keys(state.pending).length;
 if(isHome||!b.disabled)row.append(b);
 row.append(button('Mode ultime',()=>start(true),'dark'));
 if(!isHome)row.append(link('Retour à la bibliothèque',library));
 host.append(row);
 if(isHome)host.append(el('p',b.disabled?'Ma revanche s’ouvre quand une difficulté est repérée.':'Ma revanche reprend les difficultés repérées.'),el('p','En Mode ultime, décris une autre scène sans aide. Le bilan arrive à la fin.'));
 host.append(el('p',motto,'motto'));
}
function start(ultimate){
 const scene=shuffle(scenes.filter(s=>s.id!==state.last&&(!ultimate||s.id!==state.training)))[0];
 state.last=scene.id;
 if(!ultimate)state.training=scene.id;
 persist();
 review=null;run={ultimate,scene,items:questions(scene,ultimate,shuffle),index:0,records:[],errors:0};
 render();
}
function remember(code,q){
 if(!code)return;
 state.pending[code]={scene:q.scene.id,action:q.action.id,pronoun:q.pronoun};
 persist();
}
function render(){
 const q=run.items[run.index], ultimate=run.ultimate;
 const level=['Observe et reconnais','Construis','Décris'][q.level-1];
 const panel=shell(ultimate?'Décris la scène':level,ultimate?'MODE ULTIME':'NIVEAU '+q.level+' · LOOK & DESCRIBE');
 progress(panel,run.index,run.items.length);
 showScene(panel,run.scene);focal(panel,q);
 const controls=el('div','','look-stage'), feedback=el('div');
 feedback.setAttribute('role','status');panel.append(controls,feedback);
 const aids=ultimate?null:helpers(q);
 if(aids)panel.append(aids);
 let locked=false;
 const submit=(value,selected)=>{
  if(locked)return;
  if(!value.trim()){feedback.replaceChildren(bubble('Réponse attendue','Écris ou choisis une réponse.'));return;}
  const result=assess(q,value);
  if(!ultimate&&!result.ok){
   run.errors++;remember(result.code,q);
   for(const b of controls.querySelectorAll('button'))b.classList.remove('wrong');
   selected?.classList.add('wrong');
   feedback.replaceChildren(bubble('À vérifier',result.detail,'wrong'));return;
  }
  locked=true;run.records.push({q,value,result});
  controls.replaceChildren();
  if(aids)aids.hidden=true;
  feedback.replaceChildren(ultimate?bubble('','Réponse enregistrée.'):bubble('✓ Well done!',value,'good','en'));
  const next=button(run.index===run.items.length-1?'Voir mon bilan':'Continuer',()=>{
   run.index++;
   if(run.index===run.items.length)finish();else render();
  });
  feedback.append(next);next.focus();
 };
 if(!ultimate&&q.kind==='choice')choiceList(controls,answerChoices(q,shuffle),submit);
 else compose(controls,q,ultimate?'write':q.kind,submit);
}
function finish(){
 const done=run;run=null;
 const score=done.records.filter(x=>x.result.ok).length;
 if(done.ultimate){
  state.ultimate++;
  for(const {q,result} of done.records)if(!result.ok)remember(result.code,q);
 }else state.completed++;
 persist();
 const panel=shell(done.ultimate&&score<done.items.length?'Épreuve terminée !':'Great job!',done.ultimate?'MODE ULTIME':'LOOK & DESCRIBE');
 panel.classList.add('look-result');
 const banner=el('div','','victory');
 banner.append(img(portrait+'victoire.webp','','hero'),el('strong',score+' / '+done.items.length+' réponses réussies'));
 panel.append(banner);
 if(!done.ultimate)panel.append(el('p',done.errors===0?'Aucune erreur !':done.errors+' tentative'+(done.errors===1?' incorrecte corrigée.':'s incorrectes corrigées.')));
 const labels=[...new Set(done.records.filter(r=>r.result.ok).map(r=>r.q.action.fr))];
 panel.append(el('h3','Activités décrites'),el('p',labels.length?labels.join(' · '):'Les descriptions à retravailler figurent ci-dessous.'));
 panel.append(el('h3','Compétences travaillées'),el('p','Observer une scène · Choisir le pronom · Accorder am, is ou are · Former le verbe en -ing'));
 if(done.ultimate)for(const correct of [true,false]){
  const subset=done.records.filter(r=>r.result.ok===correct);
  if(!subset.length)continue;
  panel.append(el('h3',correct?'Tes réussites':'À retravailler'));
  for(const {q,value,result} of subset){
   const card=bubble(q.prompt,value,correct?'good':'wrong','en');
   if(!correct)card.append(bubble('Réponse possible',q.answer,'good','en'),el('p',result.detail));
   panel.append(card);
  }
 }
 actions(panel);
}
function startReview(){
 if(!Object.keys(state.pending).length)return;
 run=null;review={codes:Object.keys(state.pending),index:0,phase:0,attempt:0};
 renderReview();
}
function reviewQuestion(code){
 const seed=state.pending[code];
 const candidates=scenes.filter(s=>s.id!==seed.scene);
 const scene=candidates[(review.phase+review.attempt)%candidates.length];
 const pool=scene.actors.filter(a=>a.action.id!==seed.action);
 const actors=seed.pronoun==='They'&&code!=='spelling'
  ?scene.actors.filter(x=>scene.actors.some(y=>x!==y&&x.action===y.action))
  :[pool.find(a=>a.person.pronoun===seed.pronoun.toLowerCase())??pool[review.attempt%pool.length]??scene.actors[0]];
 return question(scene,actors,3,seed.pronoun==='I'?'voice':'write');
}
function reviewChoices(code,q){
 const {pronoun,aux,action}=q;
 const tail=action.ing+' '+action.object;
 const wrong={
  pronoun:(pronoun==='She'?'He':'She')+' '+aux+' '+tail+'.',
  missing:pronoun+' '+tail+'.',
  auxiliary:pronoun+' '+(aux==='is'?'are':'is')+' '+tail+'.',
  ing:pronoun+' '+aux+' '+action.base+' '+action.object+'.',
  spelling:pronoun+' '+aux+' '+action.ing.slice(0,-1)+' '+action.object+'.',
  order:aux+' '+pronoun.toLowerCase()+' '+tail+'.',
  words:pronoun+' '+aux+' '+action.ing+' something unrelated.',
  observe:answerChoices(q,shuffle).find(x=>assess(q,x).code==='observe')
 };
 return shuffle([q.answer,wrong[code]]);
}
function renderReview(){
 const code=review.codes[review.index], q=reviewQuestion(code), phase=review.phase;
 const panel=shell(['Je comprends','Je m’entraîne','Je vérifie'][phase],'MA REVANCHE');
 progress(panel,review.index,review.codes.length);
 panel.append(el('p',rules[code][0]));showScene(panel,q.scene);focal(panel,q);
 if(phase===0){
  panel.append(bubble('À retenir',rules[code][1]),bubble('Exemple',q.answer,'good','en'),
   button('Continuer',()=>{review.phase=1;renderReview();}));return;
 }
 const controls=el('div'),feedback=el('div');
 feedback.setAttribute('role','status');panel.append(controls,feedback);
 if(phase===1)panel.append(helpers(q));
 const submit=value=>{
  const result=assess(q,value);
  if(!result.ok){
   feedback.replaceChildren(bubble('À vérifier',result.detail,'wrong'));
   if(phase===2&&value.trim()){
    controls.replaceChildren();
    feedback.append(button('Continuer',()=>{review.phase=0;review.attempt++;renderReview();}));
   }
   return;
  }
  controls.replaceChildren();
  feedback.replaceChildren(bubble('✓ Well done!',value,'good','en'));
  if(phase===1){
   feedback.append(button('Continuer',()=>{review.phase=2;renderReview();}));return;
  }
  delete state.pending[code];persist();
  feedback.append(button('Continuer',()=>{
   review.index++;
   if(review.index<review.codes.length){review.phase=review.attempt=0;renderReview();return;}
   const count=review.codes.length;review=null;
   const end=shell('Revanche réussie !');
   end.append(el('p',count===1?'Une difficulté retravaillée en autonomie.':count+' difficultés retravaillées en autonomie.'));
   actions(end);
  }));
 };
 if(phase===1)choiceList(controls,reviewChoices(code,q),submit);
 else compose(controls,q,'write',submit);
}
home();
