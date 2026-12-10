import {motto,places,scenarios,steps} from './scenarios.mjs';
import {assess,rules} from './check.mjs';
import {cluePanel} from './clues.mjs';
import {practice} from './review.mjs';
import {shuffle,nextCase} from '../club-v2/state.mjs';

const app=document.querySelector('#app');
const key='scool:brevet-v2:1';
const storage=new URLSearchParams(location.search).has('validation')?sessionStorage:localStorage;
const library='../../../index.html';
const portrait='club-v2-images/';
const images='brevet-v2/images/';
let saved={pending:{},deck:[],last:null,training:null,completed:0,ultimate:0};
try{
 const value=JSON.parse(storage.getItem(key));
 if(value?.pending&&Array.isArray(value.deck))saved=value;
}catch{}
const persist=()=>{try{storage.setItem(key,JSON.stringify(saved));}catch{}};
let run=null,review=null;
const el=(tag,text='',cls='')=>{
 const node=document.createElement(tag);
 node.className=cls;
 if(text)node.textContent=text;
 return node;
};
function button(text,action,cls='primary'){
 const node=el('button',text,cls);node.type='button';
 node.addEventListener('click',action);
 return node;
}
function photo(path,alt='',cls=''){
 const node=el('img','',cls);node.src=path;node.alt=alt;
 return node;
}
function backLink(){
 const node=el('a','Retour à la bibliothèque');node.href=library;
 node.addEventListener('click',event=>{
  if((run||review)&&!confirm('Quitter cette partie ?'))event.preventDefault();
 });
 return node;
}
function shell(title,badge='MYSTERY MISSION · UNITÉ 7'){
 app.replaceChildren();
 const nav=el('nav');nav.append(backLink());
 if(run||review)nav.append(button(run?.ultimate?'Quitter l’épreuve':'Quitter la partie',()=>{
  if(confirm('Quitter cette partie ?'))home();
 },'quiet'));
 const header=el('header','','mast');
 header.append(el('p',badge),el('h1','Le brevet disparu'));
 const panel=el('section','','panel');
 const heading=el('h2',title);heading.tabIndex=-1;panel.append(heading);
 app.append(nav,header,panel);
 heading.focus({preventScroll:true});
 return panel;
}
function bubble(label,text,cls='',lang='fr'){
 const card=el('div','','bubble '+cls);
 if(label)card.append(el('strong',label));
 const p=el('p',text);p.lang=lang;card.append(p);
 return card;
}
function progress(host,index,total){
 const bar=el('div','','segments');
 bar.setAttribute('aria-hidden','true');
 for(let i=0;i<total;i++)bar.append(el('span','',i<index?'done':i===index?'current':''));
 host.append(el('p','Étape '+(index+1)+' sur '+total,'step-count'),bar);
}
function witnesses(host,people){
 const row=el('div','','people');
 for(const person of people.filter(Boolean)){
  const tile=el('div','','portrait');tile.append(photo(portrait+person.id+'.webp'),el('strong',person.name));row.append(tile);
 }
 if(row.children.length)host.append(row);
}
function actions(host,isHome=false){
 const row=el('div','','commands');
 row.append(button(isHome?'Ouvrir l’enquête':'Nouvelle enquête',()=>start(false)));
 const b=button(isHome?'Ma revanche':'Prendre ma revanche',beginReview,'secondary');
 b.disabled=!Object.keys(saved.pending).length;
 if(isHome||!b.disabled)row.append(b);
 row.append(button('Mode ultime',()=>start(true),'dark'));
 if(!isHome)row.append(backLink());
 host.append(row,el('p',motto,'motto'));
 if(isHome&&b.disabled)host.append(el('p','Ma revanche s’ouvre quand une difficulté est repérée.'));
}
function home(){
 run=review=null;
 const p=shell('The Missing Patent');
 p.prepend(photo(images+'expo.webp','Une exposition scientifique à l’école','hero'));
 p.append(el('p','Une invention. Des plans disparus. Plusieurs témoins.'),
  el('p','Le jour de l’exposition est arrivé. Les plans d’une invention sont introuvables. Interroge les élèves qui étaient là hier et retrouve les documents avant la présentation.'));
 const list=el('ol','','steps');
 for(const text of ['Interroge les témoins.','Rassemble les indices.','Résous l’enquête.'])list.append(el('li',text));
 p.append(list);actions(p,true);
}
function start(ultimate){
 let index=nextCase(saved,scenarios.length);
 if(ultimate&&index===saved.training){
  const trained=index;
  index=nextCase(saved,scenarios.length);
  saved.deck=saved.deck.filter(x=>x!==trained);
  saved.deck.unshift(trained);
 }
 if(!ultimate)saved.training=index;
 persist();review=null;
 run={index,s:scenarios[index],i:0,ultimate,records:[],errors:0,chosen:null,clues:cluePanel()};
 render();
}
function aids(t){
 const box=el('div','','aids'), grammar=el('details'), lex=el('details');
 const line=el('p','','grammar');
 for(const word of t.help.split(' + '))line.append(el('span',word));
 grammar.append(el('summary','Explique-moi'),line);
 const dictionary={find:'trouver',see:'voir',get:'recevoir',have:'avoir',do:'faire',take:'apporter',put:'mettre',move:'déplacer',leave:'laisser'};
 const noun=t.s.short.replace(/^the /,'');
 lex.append(el('summary','Aide-moi avec les mots'),el('p',(dictionary[t.base]??'verbe')+' → '+t.base+' · '+t.s.fr+' → '+noun));
 box.append(grammar,lex);
 return box;
}
function options(host,values,choose,rooms=false){
 const group=el('div','','choices');
 for(const value of values){
  const label=rooms?places[value].label:value;
  const b=button(label,()=>choose(label,b),'option');
  b.lang='en';
  if(rooms){
   b.classList.add('club','room');
   b.prepend(photo(images+value+'.webp'));
   b.append(el('small',places[value].feature));
  }
  group.append(b);
 }
 host.append(group);
}
function compose(host,t,submit,tileMode=false){
 const form=el('form'), input=el('textarea'), commands=el('div','','commands');
 input.lang='en';input.autocomplete='off';input.spellcheck=false;input.autocapitalize='off';
 input.setAttribute('aria-label','Ta réponse en anglais');input.setAttribute('autocorrect','off');
 form.append(input);
 if(tileMode){
  input.readOnly=true;input.placeholder='Construis ta phrase ici…';
  const tiles=el('div','','tokens');
  const words=t.model.match(/[^\s?!.,]+|[?!.,]/g);
  if(t.kind==='negative')words.push('.');
  for(const word of shuffle(words)){
   const b=button(word,()=>{
    input.value+=/^[.?!,]$/.test(word)?word:(input.value?' ':'')+word;
    b.disabled=true;
   },'tile');
   tiles.append(b);
  }
  form.append(tiles);
  commands.append(button('Effacer',()=>{input.value='';for(const b of tiles.children)b.disabled=false;},'quiet'));
 }
 const validate=el('button',t.kind==='report'&&!run?.ultimate?'Terminer l’enquête':'Valider','primary');
 validate.type='submit';commands.append(validate);form.append(commands);
 form.addEventListener('submit',event=>{event.preventDefault();submit(input.value);});
 host.append(form);
}
function remember(code,stage=run.i){
 if(!code)return;
 saved.pending[code]={index:run.index,stage};persist();
}
function render(){
 const {i,s,ultimate,clues}=run,t=steps(s,run.chosen??s.target)[i];
 const p=shell(t.title,ultimate?'MODE ULTIME':'MYSTERY MISSION · '+s.title);
 progress(p,i,6);
 const toolbar=el('div','','clue-bar');
 toolbar.append(el('span',s.invention),clues.button,clues.dialog);
 p.append(toolbar);
 witnesses(p,t.kind==='report'?[s.first,s.third]:[t.who]);
 if(i===0)p.append(photo(images+'preuves.webp','Objets du dossier scientifique','evidence-art'));
 if(i===5)p.append(photo(images+s.id+'.webp',s.fr,'case-object'));
 p.append(el('p',t.prompt,'prompt'));
 if(i===0&&!ultimate)p.append(bubble('Carnet de bord',t.document,'document','en'));
 if(i===2){
  const testimonial=ultimate?'I went straight to '+s.third.name+'. No visit to '+places[s.excluded].label.toLowerCase()+'.':t.dialogue;
  p.append(bubble(s.second.name,testimonial,'witness','en'));
 }
 if(i===4)p.append(el('p','Tu peux relire les témoignages dans Mes indices.'));
 if(i===5)p.append(bubble('Lieu de recherche',places[run.chosen].label,'document','en'));
 const controls=el('div'),feedback=el('div');feedback.setAttribute('role','status');
 p.append(controls,feedback);
 const support=!ultimate&&t.help?aids(t):null;
 if(support)p.append(support);
 let locked=false;
 const submit=(value,selected)=>{
  if(locked)return;
  if(!value.trim()){feedback.replaceChildren(bubble('Réponse attendue','Écris ou choisis une réponse.'));return;}
  const result=assess(t,value);
  if(!ultimate&&!result.ok){
   run.errors++;remember(result.code);
   for(const b of controls.querySelectorAll('button'))b.classList.remove('wrong');
   selected?.classList.add('wrong');
   feedback.replaceChildren(bubble('À vérifier',result.detail,'wrong'));return;
  }
  locked=true;
  if(i===4)run.chosen=s.options.find(id=>places[id].label===value);
  run.records.push({t,value,result});
  controls.replaceChildren();
  if(support)support.hidden=true;
  if(ultimate){
   const text=t.neutral??'The report is ready.';
   clues.add(text);
   feedback.replaceChildren(bubble('','Réponse enregistrée.'));
   if(i<4)feedback.append(bubble('Nouvel indice',text,'document','en'));
  }else{
   clues.add(t.clue);
   feedback.replaceChildren(bubble('✓ Well done!',value,'good','en'));
   if(t.dialogue&&i!==2)feedback.append(bubble(t.who.name,t.dialogue,'witness','en'));
   if(t.clue&&t.clue!==t.dialogue)feedback.append(bubble('Nouvel indice',t.clue,'document','en'));
   if(i===4)feedback.append(photo(images+s.id+'.webp',s.fr,'case-object'));
   if(i===5)feedback.append(bubble('Case closed!',s.reason,'witness','en'));
  }
  const next=button(i===5?'Voir mon bilan':'Continuer',()=>{
   run.i++;
   if(run.i===6)finish();else render();
  });
  feedback.append(next);next.focus();
 };
 if(t.kind==='place')options(controls,shuffle(t.options),submit,true);
 else if(!ultimate&&t.kind==='past')options(controls,shuffle(t.options),submit);
 else compose(controls,t,submit,!ultimate&&(i===1||i===2));
}
function finish(){
 const done=run;
 if(done.ultimate){
  saved.ultimate++;
  for(const record of done.records)if(!record.result.ok)remember(record.result.code,record.t.i);
 }else saved.completed++;
 persist();run=null;
 const score=done.records.filter(r=>r.result.ok).length;
 const found=done.chosen===done.s.target;
 const p=shell(found?'CASE CLOSED!':'Épreuve terminée !',done.ultimate?'MODE ULTIME':'MYSTERY MISSION');
 const banner=el('div','','victory');
 banner.append(photo(images+'victoire.webp','Les plans retrouvés et l’exposition ouverte','hero'),el('strong',found?'Great job, detective!':'The full story'));
 p.append(banner,witnessesWrap(done.s));
 p.append(bubble(found?'Documents retrouvés':'Lieu exact',done.s.object+' · '+places[done.s.target].label,'document','en'),
  bubble('Dénouement',done.s.reason+' The science exhibition can begin.','witness','en'));
 if(!done.ultimate){
  p.append(el('p','6 étapes terminées · '+done.errors+' tentative'+(done.errors===1?' corrigée':'s corrigées')),
   el('h3','Compétences travaillées'),el('p','Verbes irréguliers · didn’t + base verbale · questions avec did · lecture des indices · rapport au passé'));
 }else{
  p.append(el('h3',score+' / 6 étapes réussies'),el('p','Résolution : '+(found?'tu as choisi le bon lieu.':'tu as choisi '+places[done.chosen].label+'.')));
  for(const ok of [true,false]){
   const list=done.records.filter(r=>r.result.ok===ok);
   if(!list.length)continue;
   p.append(el('h3',ok?'Tes réussites':'À retravailler'));
   for(const {t,result,value} of list){
    const card=bubble(ok?t.title:rules[result.code]?.[0]??'Réponse à préciser',t.prompt);
    card.append(bubble('Ta réponse',value,ok?'good':'wrong','en'));
    if(!ok)card.append(bubble('Réponse possible',t.model,'good','en'),el('p',result.detail));
    p.append(card);
   }
  }
 }
 p.append(done.clues.button,done.clues.dialog);actions(p);
}
function witnessesWrap(s){
 const div=el('div');
 witnesses(div,[s.first,s.second,s.third]);
 return div;
}
function beginReview(){
 if(!Object.keys(saved.pending).length)return;
 run=null;review={codes:Object.keys(saved.pending),i:0,phase:0,attempt:0};
 renderReview();
}
function renderReview(){
 const {codes,i,phase,attempt}=review,code=codes[i];
 const exercise=practice(code,saved.pending[code].index,attempt,phase,saved.pending[code].stage),t=exercise.t;
 const p=shell(['Je comprends','Je m’entraîne','Je vérifie'][phase],'MA REVANCHE');
 progress(p,i,codes.length);witnesses(p,[t.who]);
 p.append(el('p',rules[code][0]));
 if(t.dialogue&&(code==='meaning'||t.kind==='negative')){
  const text=phase===2&&t.kind==='negative'?'I went straight to '+t.s.third.name+'. No visit to '+places[t.s.excluded].label.toLowerCase()+'.':t.dialogue;
  p.append(bubble(t.who.name,text,'witness','en'));
 }
 if(phase===0){
  p.append(bubble('À retenir',exercise.explanation),bubble('Exemple',t.model,'good','en'),
   button('Continuer',()=>{review.phase=1;renderReview();}));return;
 }
 p.append(el('p',t.prompt,'prompt'));
 const controls=el('div'),feedback=el('div');feedback.setAttribute('role','status');
 p.append(controls,feedback);
 const submit=value=>{
  if(!value.trim()){feedback.replaceChildren(bubble('','Écris ou choisis une réponse.'));return;}
  if(!exercise.check(value)){
   feedback.replaceChildren(bubble('À vérifier',exercise.explanation,'wrong'));
   if(phase===2){
    controls.replaceChildren();
    feedback.append(button('Continuer',()=>{review.phase=0;review.attempt++;renderReview();}));
   }
   return;
  }
  controls.replaceChildren();feedback.replaceChildren(bubble('✓ Well done!',value,'good','en'));
  if(phase===2){delete saved.pending[code];persist();}
  feedback.append(button('Continuer',()=>{
   if(phase===1){review.phase=2;renderReview();return;}
   review.i++;review.phase=review.attempt=0;
   if(review.i<review.codes.length){renderReview();return;}
   const count=review.codes.length;review=null;
   const end=shell('Revanche réussie !');
   end.append(el('p',count===1?'Une difficulté retravaillée en autonomie.':count+' difficultés retravaillées en autonomie.'));
   actions(end);
  }));
 };
 if(code==='meaning')options(controls,shuffle(t.options),submit,true);
 else if(phase===1)options(controls,shuffle(exercise.options),submit);
 else compose(controls,t,submit);
}
home();
