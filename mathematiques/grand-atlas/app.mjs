import {available,lookup,inventory} from './catalog.mjs';
import {search} from './search.mjs';
import {lessons} from './lessons.mjs';
import {element as el,action,link,row,slider} from './ui.mjs';
import {visual,illustration} from './visuals.mjs';
import {skills} from './exercises.mjs';
import {load,save,createProfile,serialize,importProfiles} from './storage.mjs';
import {advance,hint,progress,silent,start,submit} from './session.mjs';

const app=document.querySelector('#app'),notice=document.querySelector('#notice');
const db=load(localStorage);
let profile=db.profiles.find(p=>p.id===db.active);
const paths={profiles:'#profils',progress:'#progres',review:'#revanche',pilot:'#pilotage',run:'#serie'};
const topicLink=(id,section)=>'#notion/'+id+(section?'/'+section:'');
const sections=[['decouvrir','Je découvre'],['visualiser','Je visualise'],['manipuler','Je manipule'],['retenir','Je retiens'],['faire','Je sais faire'],['pieges','J’évite les pièges'],['entrainer','Je m’entraîne'],['verifier','Je vérifie']];
function persist(){
 try{save(localStorage,db);}catch{notice.textContent='Le navigateur ne peut pas enregistrer ce profil. Tu peux l’exporter.';}
}
function page(title){
 app.replaceChildren();
 const p=el('section',undefined,'panel');
 if(title)p.append(el('h2',title));
 app.append(p);return p;
}
function section(parent,id,title){
 const part=el('section',undefined,'lesson-section');part.id=id;part.append(el('h3',title));parent.append(part);return part;
}
function panels(parent,title,text){
 const d=el('details');d.append(el('summary',title),el('p',text));parent.append(d);return d;
}
function cards(parent,items){
 const grid=el('div',undefined,'grid');
 for(const item of items){
  const card=el('article',undefined,'card');card.append(el('h3'),el('p',item.description));
  card.querySelector('h3').append(link(item.title,topicLink(item.id)));
  grid.append(card);
 }
 parent.append(grid);
}
function go(hash){
 if(location.hash===hash)render();
 else location.hash=hash;
}
function home(){
 const p=page();
 const banner=el('img',undefined,'atlas-art');banner.src='atlas.webp';banner.alt='';banner.width=1040;banner.height=347;
 const label=el('label','Trouve une notion'),field=el('input');field.type='search';field.placeholder='Ex. règle de trois ou calcul avec des moins';field.setAttribute('aria-label','Trouve une notion');label.append(field);
 const results=el('section');const heading=el('h2','Les fiches de l’Atlas');
 function refresh(){
  results.replaceChildren(heading);
  heading.textContent=field.value.trim()?'Résultats de recherche':'Les fiches de l’Atlas';
  const items=search(field.value);
  if(items.length)cards(results,items);else results.append(el('p','Aucune fiche ne correspond à cette recherche.'));
 }
 field.oninput=refresh;
 p.append(label,banner,row(link(profile?'Profil · '+profile.name:'Créer un profil',paths.profiles),
  link('Mes progrès',paths.progress),link('Ma revanche',paths.review),link('Tableau de pilotage',paths.pilot)));
 if(profile?.run&&!profile.run.complete)p.append(row(link('Reprendre la série',paths.run)));
 p.append(results);refresh();
 if(profile?.favorites.length){const f=section(p,'favoris','Mes favoris');cards(f,profile.favorites.map(id=>lookup[id]));}
 if(profile?.recent.length){const r=section(p,'recent','Récemment consultées');cards(r,profile.recent.map(id=>lookup[id]));}
}
function lesson(id){
 const item=lookup[id],content=lessons[id],p=page(item.title);
 p.append(row(link('Toutes les notions','#'),link(profile?'Profil · '+profile.name:'Créer un profil',paths.profiles)));
 if(profile){
  const favor=action('',()=>{
   const has=profile.favorites.includes(id);
   profile.favorites=has?profile.favorites.filter(x=>x!==id):[...profile.favorites,id];
   update();persist();
  },'quiet');
  const update=()=>{
   const has=profile.favorites.includes(id);
   favor.textContent=has?'Retirer des favoris':'Ajouter aux favoris';favor.setAttribute('aria-pressed',String(has));
  };
  update();p.append(favor);
  profile.recent=[id,...profile.recent.filter(x=>x!==id)].slice(0,5);persist();
 }
 const nav=row(...sections.map(([key,title])=>link(title,topicLink(id,key))));nav.classList.add('section-nav');p.append(nav);
 const theory=section(p,'decouvrir','Je découvre');
 theory.append(el('p',content.formal),el('p',content.example,'math'));
 panels(theory,'Explique-moi autrement',content.other).append(illustration(id,2));
 panels(theory,'Fais-moi comprendre simplement',content.simple).append(illustration(id,3));
 const prior=el('details');prior.append(el('summary','Prérequis'));
 for(const key of item.requirements){
  const requirement=lookup[key];prior.append(el('h4',requirement.title),el('p',requirement.recap));
 }
 theory.append(prior);
 const show=section(p,'visualiser','Je visualise');show.append(el('p',content.visual),illustration(id));
 const manipulate=section(p,'manipuler','Je manipule');manipulate.append(visual(id));
 const memo=section(p,'retenir','Je retiens');memo.classList.add('print-sheet');
 memo.append(el('p',content.rule),el('p',content.example,'math'),el('p',content.traps[0][1]),
  action('Imprimer le résumé',()=>{document.body.classList.add('printing');try{window.print();}finally{document.body.classList.remove('printing');}},'quiet'));
 const walkthrough=section(p,'faire','Je sais faire'),list=el('ol');
 let next=0;
 const reveal=action('Afficher la première étape',()=>{
  list.append(el('li',content.steps[next++]));reveal.textContent='Afficher l’étape suivante';reveal.hidden=next===content.steps.length;
 },'quiet');
 walkthrough.append(list,reveal);
 const traps=section(p,'pieges','J’évite les pièges');
 for(const [wrong,explain,check] of content.traps){
  const d=panels(traps,wrong,explain);d.append(el('p',check));
 }
 const train=section(p,'entrainer','Je m’entraîne');train.append(el('p','Cinq questions, deux tentatives maximum.'),action('Commencer l’entraînement',()=>begin(id,'train'),'primary'));
 const verify=section(p,'verifier','Je vérifie');verify.append(el('p','Quatre nouvelles questions. Le bilan apparaît à la fin.'),action('Vérifier mes acquis',()=>begin(id,'verify'),'primary'));
 p.append(row(...item.related.map(other=>link(lookup[other].title,topicLink(other))),...item.activities.map(([name,url])=>link(name,url))));
}
function begin(id,mode,skill){
 if(!profile){notice.textContent='Crée ou choisis un profil pour enregistrer ta série.';go(paths.profiles);return;}
 if(profile.run&&!profile.run.complete&&!confirm('Remplacer la série en cours ?'))return;
 start(profile,id,mode,skill);persist();go(paths.run);
}
function exercise(){
 if(!profile?.run){home();return;}
 const r=profile.run,q=r.tasks[r.index],p=page(r.complete?'Bilan de la série':lookup[r.topic].title);
 p.append(row(link('Quitter et enregistrer','#'),link('Retour à la fiche',topicLink(r.topic))));
 if(r.complete){
  p.append(el('p',r.results.filter(x=>x.status==='auto').length+' / '+r.results.length+' réussites autonomes','math'));
  const writing=r.results.filter(x=>x.writing);
  p.append(el('p','Production autonome : '+writing.filter(x=>x.status==='auto').length+' / '+writing.length+'.'));
  for(const item of r.results)panels(p,item.question.prompt,'Ta réponse : '+item.answer+' · '+item.question.explain);
  if(r.mode==='review')p.append(action('Je vérifie',()=>begin(r.topic,'review-check',r.skill),'primary'));
  p.append(link('Ma revanche',paths.review));return;
 }
 p.append(el('p',`Question ${r.index+1} sur ${r.tasks.length}`),el('p',q.prompt,'prompt'));
 const form=el('form');
 const input=value=>{r.input=value;persist();};
 const validate=()=>{if(submit(profile)){persist();exercise();}};
 form.onsubmit=e=>{e.preventDefault();validate();};
 if(q.choices){
  const choices=row(...q.choices.map(choice=>{
   const button=action(choice,()=>{input(choice);validate();});button.disabled=r.checked;return button;
  }));form.append(choices);
 }else{
  if(q.range){
   form.append(slider('Point d’arrivée',...q.range,Number(r.input)||0,x=>input(String(x))));
   if(!r.input&&!r.checked)input('0');
  }else{
   const label=el('label','Ta réponse'),field=el('input');field.autocomplete='off';field.value=r.input;field.disabled=r.checked;field.oninput=()=>input(field.value);label.append(field);form.append(label);
  }
  const submitButton=el('button','Valider','primary');submitButton.disabled=r.checked;form.append(submitButton);
 }
 p.append(form);
 if(r.attempts&&!r.checked)p.append(el('p',hint({skill:r.issue??q.skill})+' Tu peux encore essayer.','feedback'));
 if(r.checked){
  const result=r.results.at(-1);
  p.append(el('p',silent(r)?'Réponse enregistrée.':(result.status==='fail'?'Correction · ':'✓ ')+q.explain,'feedback'));
  p.append(action('Continuer',()=>{advance(profile);persist();exercise();},'primary'));
 }
}
function download(name,content,mime){
 const url=URL.createObjectURL(new Blob([content],{type:mime}));
 const a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function profiles(){
 const p=page('Profils locaux');p.append(link('Toutes les notions','#'),el('p','Les profils restent sur ce navigateur. Tu peux les transférer par fichier.'));
 const form=el('form'),label=el('label','Prénom ou pseudonyme'),input=el('input');input.required=true;input.maxLength=48;
 label.append(input);form.append(label,el('button','Créer un profil','primary'));
 form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name)return;profile=createProfile(name);db.profiles.push(profile);db.active=profile.id;notice.textContent='';persist();go('#');};p.append(form);
 for(const user of db.profiles){
  p.append(row(el('strong',user.name),action('Choisir',()=>{profile=user;db.active=user.id;persist();go('#');}),
   action('Exporter',()=>download('profil-atlas.json',serialize([user]),'application/json'),'quiet')));
 }
 if(db.profiles.length)p.append(action('Tout exporter',()=>download('profils-atlas.json',serialize(db.profiles),'application/json'),'quiet'));
 const upload=el('input'),uploadLabel=el('label','Importer des profils');upload.type='file';upload.accept='.json,application/json';uploadLabel.append(upload);p.append(uploadLabel);
 upload.onchange=async()=>{
  if(!upload.files.length)return;
  try{const count=importProfiles(db,await upload.files[0].text());persist();profiles();notice.textContent=count+' profil(s) ajouté(s).';}
  catch{notice.textContent='Fichier de profil incompatible.';}
 };
}
function overview(){
 const p=page('Mes progrès');p.append(row(link('Toutes les notions','#'),link('Profils',paths.profiles)),el('p','Une notion est consolidée après quatre productions autonomes distinctes en vérification, sans difficulté encore enregistrée.'));
 if(!profile){p.append(el('p','Choisis un profil pour consulter les progrès.'));return;}
 for(const item of available)p.append(row(link(item.title,topicLink(item.id)),el('span',progress(profile,item.id))));
}
function review(){
 const p=page('Ma revanche');p.append(row(link('Toutes les notions','#'),link('Profils',paths.profiles)));
 if(!profile){p.append(el('p','Choisis ton profil.'));return;}
 const items=Object.values(profile.pending);
 if(!items.length)p.append(el('p','Tes difficultés apparaîtront ici après une série.'));
 for(const item of items){
  const details=panels(p,lookup[item.topic].title+' · '+skills[item.skill][0],skills[item.skill][1]);
  details.append(el('p',item.prompt),el('p','Tu as répondu '+item.answer+'. '+item.explain),
   row(link('Relire la fiche',topicLink(item.topic,'manipuler')),action('Je m’entraîne',()=>begin(item.topic,'review',item.skill),'primary')));
 }
}
function pilotage(){
 const p=page('Tableau de pilotage');p.append(row(link('Toutes les notions','#'),link('Grille d’observation','observation.html')));
 const states=['À construire','En développement','À vérifier','Prête pour un test en classe','Testée en classe','À corriger','Validée'];
 let saved={};try{saved=JSON.parse(localStorage.getItem('scool:atlas:pilotage')??'{}');}catch{}
 const headers=['Identifiant','Notion','Collection','Type','État','Validation','Trois niveaux','Manipulation','Exercices','Vérification autonome','Remédiation','Contrôle mathématique','Observations','Retours élèves'];
 const csvCell=x=>'"'+String(x).replace(/"/g,'""')+'"';
 const data=item=>{
  const ready=Boolean(lessons[item.id]), details=saved[item.id]??{};
  return [item.id,item.title,item.collection,item.type,details.state??item.development,item.validation,...Array(5).fill(ready?'Oui':'—'),ready?'Tests automatisés':'—',details.notes??'',details.students??''];
 };
 p.append(action('Exporter le tableau CSV',()=>{
  const csv=[headers,...inventory.map(data)].map(record=>record.map(csvCell).join(';')).join('\r\n');download('pilotage-atlas.csv','\uFEFF'+csv,'text/csv;charset=utf-8');
 },'primary'),el('p',inventory.length+' notions inventoriées · ' + available.length + ' fiches disponibles. Les observations sont enregistrées sur cet appareil.'));
 for(const item of inventory){
  const card=el('details');const details=saved[item.id]??={};
  card.append(el('summary',item.title+' · '+(details.state??item.development)),el('p',item.collection+' · '+item.type));
  if(lessons[item.id])card.append(link('Ouvrir la fiche',topicLink(item.id)));
  const update=()=>{try{localStorage.setItem('scool:atlas:pilotage',JSON.stringify(saved));}catch{notice.textContent='Le tableau ne peut pas être sauvegardé.';}};
  const select=el('select');select.setAttribute('aria-label','État de '+item.title);select.append(...states.map(state=>new Option(state,state)));select.value=details.state??item.development;
  select.onchange=()=>{details.state=select.value;card.querySelector('summary').textContent=item.title+' · '+select.value;update();};card.append(select);
  for(const [key,title] of [['notes','Observations'],['students','Retours des élèves']]){
   const label=el('label',title),area=el('textarea');area.value=details[key]??'';area.oninput=()=>{details[key]=area.value;update();};label.append(area);card.append(label);
  }
  p.append(card);
 }
}
let renderedLesson;
function render(){
 const [area,id,section]=location.hash.slice(1).split('/');
 const nextLesson=area==='notion'&&Object.hasOwn(lessons,id)?id:undefined;
 const sameLesson=nextLesson!==undefined&&nextLesson===renderedLesson;
 renderedLesson=nextLesson;
 if(nextLesson){
  if(!sameLesson)lesson(nextLesson);
 }
 else if(area==='serie')exercise();
 else if(area==='profils')profiles();
 else if(area==='progres')overview();
 else if(area==='revanche')review();
 else if(area==='pilotage')pilotage();
 else home();
 if(section)document.getElementById(section)?.scrollIntoView();
 else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);render();
