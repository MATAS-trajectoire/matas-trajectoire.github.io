import {activities,series,tenses,memoryDeck,expected} from './engine.mjs';
import {verbs,labels,byId,displayForm,persons} from './verbs.mjs';
import {storyTexts,interviews} from './contexts.mjs';
import {backup,load,merge,newProfile,persist} from './storage.mjs';
import {advance,assessment,core,createRun,daily,keyOf,reviewPlan,statusLabels,submit} from './progress.mjs';
import {reference} from './reference.mjs';

const root=document.querySelector('#app'),notice=document.querySelector('#notice');
const db=load(localStorage);
let profile=db.profiles.find(p=>p.id===db.active);
const node=(tag,text,style)=>{
 const e=document.createElement(tag);
 if(text!==undefined)e.textContent=text;
 if(style)e.className=style;
 return e;
};
const button=(text,fn,style='',disabled=false)=>{
 const b=node('button',text,style);b.type='button';b.disabled=disabled;b.onclick=fn;return b;
};
const row=(...items)=>{const e=node('div',undefined,'row');e.append(...items);return e;};
const title=id=>activities.find(a=>a[0]===id)?.[1]??{ultime:'Mode ultime',diagnostic:'Diagnostic',daily:'Die täglichen Fünf',route:'Parcours progressif',training:'Je m’entraîne',verify:'Je vérifie'}[id];
const select=(label,items,value)=>{
 const l=node('label',label),s=node('select');s.setAttribute('aria-label',label);
 for(const [key,name] of items)s.add(new Option(name,key));
 if(value!==undefined)s.value=value;
 l.append(s);return [l,s];
};
function page(title){
 root.replaceChildren();window.scrollTo(0,0);
 const p=node('section',undefined,'panel');p.append(node('h2',title));root.append(p);return p;
}
function save(){
 try{persist(localStorage,db);}catch{notice.textContent='Sauvegarde locale indisponible. Exporte ton profil depuis le menu Profils.';}
}
const back=p=>p.append(row(button('Retour aux activités',home,'utility')));
const blocked=()=>profile?.run?.mode==='ultime'&&!profile.run.done;
function start(r){
 if(profile.run&&!profile.run.done&&!confirm('Abandonner la série en cours ?'))return;
 profile.run=r;save();exercise();
}
function home(){
 const p=page('Verben verstehen. Deutsch meistern.');
 p.classList.add('hero');
 const art=node('img',undefined,'portal-art');art.src='zeitportal.webp';art.alt='';art.width=960;art.height=320;p.append(art);
 if(!profile){
  p.append(row(button('Créer un profil',profiles,'primary'),button('Unser Verbbuch',book),button('Aide-mémoire',memo)));return;
 }
 if(profile.run&&!profile.run.done)p.append(button('Reprendre la série',exercise,'primary'));
 if(blocked()){
  p.append(node('p','Ton Mode ultime est en cours. Les aides seront disponibles après la série.'),
   button('Abandonner la série',()=>{
    if(!confirm('Abandonner cette évaluation ?'))return;
    const count=profile.run.records.length;
    if(count)profile.records.splice(-count);
    profile.pending=profile.run.pendingBefore??profile.pending;profile.run=null;save();home();
   },'utility'));
  return;
 }
 p.append(row(button('Profils · '+profile.name,profiles,'utility')));
 const spaces=[
  ['Die Verben',['sammler','formen','memory','familien']],
  ['Die Zeiten',['praesens','partizip','aux','perfekt','maschine','detektiv']],
  ['Die Satzwerkstatt',['klammer','modal','reparatur','partikel']],
  ['Deutsch im Alltag',['richtig','geschichte','interview','paare','challenge']]
 ];
 for(const [name,ids] of spaces){
  const area=node('section',undefined,'panel'), grid=node('div',undefined,'grid');
  area.append(node('h2',name),grid);
  for(const [id,label,note] of activities.filter(a=>ids.includes(a[0]))){
   const card=node('article',undefined,'card');card.append(button(label,()=>setup(id)),node('p',note));grid.append(card);
  }
  root.append(area);
 }
 const tools=node('section',undefined,'panel');tools.append(node('h2','Mes outils'),row(
  button('Parcours progressif',path,'primary'),button('Diagnostic',()=>start(createRun('diagnostic',series(core,24))) ),
  button('Die täglichen Fünf',()=>start(createRun('daily',daily(profile)))),
  button('Unser Verbbuch',book),button('Aide-mémoire',memo),button('Mes progrès',progress),
  button('Ma revanche',review,'teal',!Object.keys(profile.pending).length),button('Mode ultime',()=>setup('ultime'),'dark')));
 root.append(tools);
}
function profiles(){
 const p=page('Profils locaux');back(p);
 p.append(node('p','Les profils sont enregistrés dans ce navigateur. Pour changer d’ordinateur, exporte ton profil puis importe le fichier sur l’autre poste.'));
 const form=node('form'),label=node('label','Prénom ou pseudonyme'),input=node('input');input.required=true;input.maxLength=60;label.append(input);
 form.append(label,node('button','Créer un profil','primary'));form.onsubmit=e=>{
  e.preventDefault();const name=input.value.trim();if(!name)return;
  profile=newProfile(name);db.active=profile.id;db.profiles.push(profile);save();home();
 };
 p.append(form);
 function exportProfiles(list){
  const url=URL.createObjectURL(new Blob([backup(list)],{type:'application/json'}));
  const a=node('a');a.href=url;a.download='zeitmeister-profils.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 for(const item of db.profiles)p.append(row(node('strong',item.name),button('Choisir',()=>{profile=item;db.active=item.id;save();home();}),button('Exporter',()=>exportProfiles([item])),button('Supprimer',()=>{
  if(!confirm('Supprimer le profil de '+item.name+' ?'))return;
  db.profiles=db.profiles.filter(p=>p!==item);
  if(profile===item){profile=undefined;db.active=null;}
  save();profiles();
 },'utility')));
 const uploader=node('input');uploader.type='file';uploader.accept='.json,application/json';
 const uploadLabel=node('label','Importer des profils');uploadLabel.append(uploader);
 uploader.onchange=async()=>{
  if(!uploader.files.length)return;
  try{const count=merge(db,await uploader.files[0].text());save();profiles();notice.textContent=count+' profil(s) importé(s).';}
  catch{notice.textContent='Ce fichier ne correspond pas aux sauvegardes de Die Zeitmeister.';}
 };
 p.append(row(button('Tout exporter',()=>exportProfiles(db.profiles),'utility',!db.profiles.length)),uploadLabel);
}
function setup(id){
 if(blocked())return home();
 const p=page(title(id));back(p);
 const recent=profile.lastSettings?.[id]??{};
 const [qty,n]=select('Nombre de questions',[5,10,15,20,30].map(v=>[v,v]),recent.count);
 const [types,type]=select('Famille',[['','Toutes'],...Object.entries(labels),['particle','Particules séparables']]);
 const [personLabel,person]=select('Personnes',[['','Toutes'],['0,1,2','Singulier'],['3,4,5','Pluriel'],['2,5','Troisièmes personnes'],...persons.map((name,i)=>[i,name]),['6','Sie (politesse)']],recent.person);
 const [formats,format]=select('Format',[['','Format de l’activité'],['choice','Choix proposé'],['written','Réponse écrite']]);
 const [times,time]=select('Temps',[['','Tous les temps'],...Object.entries(tenses)]);
 const [scopes,scope]=select('Compétence',[['','Série mixte'],...activities.filter(a=>core.includes(a[0])).map(([key,name])=>[key,name])]);
 const group=id==='geschichte'?storyTexts:id==='interview'?interviews:null;
 const [stories,story]=select(id==='interview'?'Témoignage':'Récit',(group??[]).map(([name])=>[name,name]));
 const chosen=new Set(recent.verbs??profile.selection??verbs.map(v=>v.id));
 const list=node('div',undefined,'checks'), search=node('input'),count=node('p');
 search.placeholder='Cherche un infinitif ou un sens';search.setAttribute('aria-label','Chercher un verbe');
 function showVerbs(){
  list.replaceChildren();
  const filter=search.value.trim().toLowerCase();
  for(const v of verbs.filter(v=>[v.id,v.fr].some(x=>x.toLowerCase().includes(filter)))){
   const l=node('label'),box=node('input');box.type='checkbox';box.checked=chosen.has(v.id);
   box.onchange=()=>{if(box.checked)chosen.add(v.id);else chosen.delete(v.id);count.textContent=chosen.size+' verbes sélectionnés';};
   l.append(box,document.createTextNode(v.id+' · '+v.fr));list.append(l);
  }
  count.textContent=chosen.size+' verbes sélectionnés';
 }
 const setSelection=list=>{chosen.clear();list.forEach(v=>chosen.add(v.id));showVerbs();};
 search.oninput=showVerbs;showVerbs();
 if(id==='ultime')p.append(scopes);
 if(group)p.append(stories);
 else{
  if(id!=='memory')p.append(qty);
  p.append(types);
  if(['maschine','detektiv','klammer','ultime','challenge'].includes(id))p.append(times);
  if(['praesens','perfekt','aux','partikel','maschine','detektiv','klammer'].includes(id))p.append(personLabel);
  if(['ultime','challenge'].includes(id))p.append(formats);
  const details=node('details');details.append(node('summary','Sélectionner des verbes'),search,count,row(button('Tous',()=>{verbs.forEach(v=>chosen.add(v.id));showVerbs();}),button('Document original',()=>setSelection(verbs.filter(v=>v.rank))),button('Ajouts S-Cool',()=>setSelection(verbs.filter(v=>!v.rank))),
   button('À revoir',()=>setSelection(verbs.filter(v=>Object.values(profile.pending).some(x=>x.q.verb===v.id)))),
   button('Effacer',()=>setSelection([]),'utility')),list);
  p.append(details);
 }
 const status=node('p');status.setAttribute('role','status');
 const options=()=>{
  const filtered=verbs.filter(v=>chosen.has(v.id)&&(!type.value||v.type===type.value||type.value==='particle'&&v.particle)).map(v=>v.id);
  return group?{story:story.value}:{verbs:filtered,type:type.value,time:time.value,format:format.value,...(person.value?{persons:person.value.split(',').map(Number)}:{})};
 };
 p.append(status,button('C’est parti !',()=>{
  const config=options();
  if(!group&&!config.verbs.length){status.textContent='Choisis au moins un verbe compatible avec cette famille.';return;}
  if(id==='memory'){
   const cards=memoryDeck(config.verbs);
   if(cards.length<4){status.textContent='Sélectionne au moins deux participes différents.';return;}
   start({mode:'memory',cards,open:[],found:[],done:false,mismatch:false,attempts:0});return;
  }
  const ids=id==='ultime'?(scope.value?[scope.value]:core):id==='challenge'?core:[id];
  const tasks=series(ids,Number(n.value),config);
  if(!tasks.length){status.textContent='Aucune question pour cette combinaison. Change de famille, de format ou élargis la sélection.';return;}
  if(!group&&tasks.length<Number(n.value)&&!confirm(`Cette sélection contient ${tasks.length} question(s) distincte(s). Lancer la série plus courte ?`))return;
  const mode=id==='ultime'?'ultime':'libre';
  profile.lastSettings??={};profile.lastSettings[id]={verbs:[...chosen],count:Number(n.value),person:person.value};
  start(createRun(mode,tasks,{activity:id,...(mode==='ultime'?{pendingBefore:structuredClone(profile.pending)}:{})}));
 },'primary'));
 if(!group)p.append(button('Utiliser cette sélection pour les séries quotidiennes',()=>{
  const selected=options().verbs;
  if(!selected.length){status.textContent='Choisis au moins un verbe.';return;}
  profile.selection=selected;save();status.textContent='Sélection enregistrée pour Die täglichen Fünf.';
 },'utility'),button('Rétablir tous les verbes pour les révisions',()=>{delete profile.selection;save();status.textContent='Sélection quotidienne réinitialisée.';},'utility'));
}
const steps=[
 ['Reconnaître les verbes usuels','sammler'],['Employer le présent','praesens'],
 ['Trouver les participes','partizip'],['Choisir haben ou sein','aux'],
 ['Former le Perfekt','perfekt'],['Placer les particules','partikel'],
 ['Raconter au Präteritum','maschine','past'],['Former le Futur I','maschine','future']
];
function path(){
 const p=page('Parcours progressif');back(p);
 p.append(node('p','Chaque étape demande 80 % de réussites autonomes. Les étapes de production demandent aussi de réussir les réponses écrites.'));
 const [entry,startAt]=select('Point de départ',steps.map(([name],i)=>[i,name]),profile.entry??0);
 p.append(entry,button('Choisir ce point de départ',()=>{profile.entry=Number(startAt.value);save();path();},'utility'));
 steps.forEach(([name,id,time],i)=>{
  const done=profile.milestones.includes(i);
  const unlocked=i===(profile.entry??0)||profile.milestones.includes(i-1)||done;
  p.append(row(button((done?'✓ ':unlocked?'':'🔒 ')+(i+1)+' · '+name,()=>{
   const tasks=series([id],5,{time});
   start(createRun('route',tasks,{activity:id,step:i,requiresWriting:!['sammler','aux','partikel'].includes(id)}));
  },'utility',!unlocked)));
 });
}
function speak(text){
 const engine=window.speechSynthesis;
 const voice=engine?.getVoices().find(v=>v.lang==='de-CH')??engine?.getVoices().find(v=>v.lang.startsWith('de'));
 if(!voice){notice.textContent='Aucune voix allemande disponible sur cet appareil.';return;}
 const speech=new SpeechSynthesisUtterance(text);speech.lang=voice.lang;speech.voice=voice;speech.rate=.87;engine.cancel();engine.speak(speech);
}
function exercise(){
 const r=profile.run;
 if(r.mode==='memory')return memory();
 if(r.done)return results();
 const q=r.tasks[r.index],d=r.draft;
 const p=page(title(r.activity??r.mode));
 p.append(row(button('Enregistrer et quitter',()=>{save();home();},'utility')));
 const meter=node('progress');meter.max=r.tasks.length;meter.value=r.index+Number(d.done);meter.setAttribute('aria-label','Progression');
 p.append(node('p',`Question ${r.index+1} sur ${r.tasks.length}`),meter,node('p',q.prompt,'prompt'));
 if(q.title)p.append(node('h3',q.title));
 if(q.context)p.append(node('p',q.context,'brief'));
 if(q.order>0){
  const recap=node('details',undefined,'brief');recap.open=true;recap.append(node('summary','Relire les phrases précédentes'));
  for(const previous of r.records)recap.append(node('p',previous.q.explain));
  p.append(recap);
 }
 const source=node('p',q.source,'source');source.lang='de';p.append(source);
 const form=node('form');
 const status=node('p');status.setAttribute('role','status');
 const partial=d.attempts&&!d.done;
 const commit=(unknown=false)=>{
  if(submit(profile,unknown)){save();exercise();}
  else status.textContent='Complète les champs avant de valider.';
 };
 form.onsubmit=e=>{e.preventDefault();commit();};
 let input;
 if(q.tokens){
  const used=d.tokens??=[];
  const update=()=>{d.tokens=used;d.answers[0]=used.map(i=>q.tokens[i]).join(' ');save();exercise();};
  form.append(row(...used.map((i,j)=>button(q.tokens[i],()=>{used.splice(j,1);update();},'teal',d.done))),
   row(...q.tokens.map((t,i)=>button(t,()=>{used.push(i);update();},'',used.includes(i)||d.done))),
   button('Annuler le dernier',()=>{used.pop();update();},'utility',!used.length||d.done));
 }else q.fields.forEach((f,i)=>{
  const locked=d.done||Boolean(partial&&d.locked[i]);
  if(f.options){
   form.append(node('strong',f.label),row(...f.options.map(answer=>{
    const b=button(answer,()=>{d.answers[i]=answer;save();if(q.fields.length===1)commit();else exercise();},'',locked);
    b.setAttribute('aria-pressed',String(d.answers[i]===answer));return b;
   })));
  }else{
   const l=node('label',f.label),field=node('input');field.lang='de';field.autocomplete='off';field.spellcheck=false;field.value=d.answers[i]??'';field.disabled=locked;
   field.oninput=()=>{d.answers[i]=field.value;save();};field.onfocus=()=>{input=field;};if(!locked&&!input)input=field;l.append(field);form.append(l);
  }
 });
 if(input&&!d.done){
  const keyboard=row(...Array.from('äöüÄÖÜß',c=>button(c,()=>{
   input.setRangeText(c,input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input'));input.focus();
  },'utility')));
  keyboard.classList.add('keyboard');form.append(keyboard);
 }
 if(!d.done&&(q.fields.length>1||!q.fields[0].options))form.append(node('button','Valider','primary'));
 p.append(form,status);
 if(r.mode==='diagnostic'&&!d.done)p.append(button('Je ne sais pas',()=>commit(true),'utility'));
 if(!assessment(r)&&!d.done){
  if(partial)p.append(node('p','Une tentative restante. Vérifie la forme demandée et la place du verbe.','feedback'));
  const lookup=byId[q.verb];
  p.append(row(button('Écouter la consigne allemande',()=>speak(q.source),'utility'),
   button('Explique-moi',()=>{d.help=true;save();status.textContent=reference[q.activity==='aux'?4:q.activity==='klammer'?6:q.activity==='partikel'?2:q.activity==='partizip'?3:0][1];},'utility')));
  if(lookup&&!['sammler','richtig','paare'].includes(q.activity))p.append(button('Sens du verbe indiqué',()=>{status.textContent=lookup.fr;},'utility'));
 }
 if(d.done){
  const record=r.records.at(-1),ok=record.status!=='fail'&&record.status!=='unknown';
  p.append(node('p',assessment(r)?'Réponse enregistrée.':(ok?'✓ Bien joué ! ':'Correction · ')+q.explain,'feedback'+(!assessment(r)&&ok?' ok':'')),
   button('Continuer',()=>{advance(profile);save();exercise();},'primary'));
 }
}
function memory(){
 const r=profile.run,p=page('Das Verb-Memory');
 p.append(row(button('Enregistrer et quitter',()=>{save();home();},'utility')),node('p',`${r.found.length/2} / ${r.cards.length/2} paires trouvées`));
 if(r.done){p.append(node('h3','Mission accomplie !'));back(p);return;}
 const board=node('div',undefined,'memory');
 for(const card of r.cards){
  const open=r.open.includes(card.id)||r.found.includes(card.id);
  board.append(button(open?card.text:card.id.endsWith(':0')?'Infinitif':'Partizip II',()=>{
   r.open.push(card.id);
   if(r.open.length===2){
    r.attempts++;
    const [first,second]=r.open.map(x=>r.cards.find(c=>c.id===x));
    if(first.pair===second.pair){r.found.push(...r.open);r.open=[];r.done=r.found.length===r.cards.length;}
    else r.mismatch=true;
   }
   save();memory();
  },open?'teal':'dark',open||r.mismatch));
 }
 p.append(board);
 if(r.mismatch)p.append(button('Retourner les cartes',()=>{r.open=[];r.mismatch=false;save();memory();},'primary'));
}
function results(){
 const r=profile.run,p=page('Bilan de la série');
 for(const [status,label] of Object.entries(statusLabels))p.append(node('p',label+' · '+r.records.filter(x=>x.status===status).length));
 if(r.mode==='route')p.append(node('p',profile.milestones.includes(r.step)?'Étape validée.':'Cette étape reste à valider.'));
 if(r.mode==='verify')p.append(node('p',profile.pending[r.reviewKey]?'Cette difficulté reste à travailler.':'Vérification réussie.'));
 if(r.mode==='diagnostic'){
  const trouble=r.records.find(x=>x.status!=='auto');
  const step=steps.findIndex(([,id])=>id===trouble?.q.activity);
  p.append(node('p',step>=0?`Point d’entrée conseillé · étape ${step+1}, ${steps[step][0]}.`:'Commence le parcours ou choisis un module à approfondir.'),button('Voir le parcours',path,'utility'));
 }
 const correction=node('section');correction.append(node('h3','Corrections'));
 for(const {q,status,answers} of r.records){
  const d=node('details',undefined,'card');
  d.append(node('summary',statusLabels[status]+' · '+q.source),node('p','Ta réponse · '+(answers.join(' · ')||'Je ne sais pas')),
   node('p','Réponse attendue · '+expected(q)),node('p',q.explain));correction.append(d);
 }
 p.append(correction);
 if(r.mode==='training'&&r.verify?.length)p.append(button('Je vérifie',()=>start(createRun('verify',r.verify,{reviewKey:r.reviewKey})),'primary'));
 back(p);
}
function progress(){
 const p=page('Mes progrès');back(p);
 if(!profile.records.length)p.append(node('p','Tes premières séries apparaîtront ici.'));
 for(const [id,label] of activities){
  const data=profile.records.filter(r=>r.q.activity===id);
  if(!data.length)continue;
  const d=node('details',undefined,'card');d.append(node('summary',label+' · '+data.length+' réponses'));
  for(const status of Object.keys(statusLabels))d.append(node('p',statusLabels[status]+' · '+data.filter(x=>x.status===status).length));
  p.append(d);
 }
 const terms=new Map();
 for(const r of profile.records.filter(x=>x.q.verb)){
  const key=keyOf(r.q);terms.set(key,{q:r.q,status:r.status});
 }
 const d=node('details',undefined,'card');d.append(node('summary','Dernière réponse par verbe et compétence'));
 for(const {q,status} of terms.values())d.append(node('p',q.verb+' · '+title(q.activity)+' · '+statusLabels[status]));
 if(terms.size)p.append(d);
}
function review(){
 const p=page('Ma revanche');back(p);
 for(const [key,item] of Object.entries(profile.pending))p.append(row(button((item.q.verb??title(item.q.activity))+' · '+item.field,()=>{
  const panel=page('Je comprends');back(panel);
  panel.append(node('p',item.q.source,'source'),node('p','Ta réponse · '+item.answer),node('p','Réponse attendue · '+item.q.fields[item.index].valid.join(' / ')),node('p',item.q.explain));
  const plan=reviewPlan(item);
  if(plan.training.length)panel.append(button('Je m’entraîne',()=>start(createRun('training',plan.training,{reviewKey:key,verify:plan.verify})),'primary'));
  if(plan.verify.length<3)panel.append(node('p','Cette difficulté restera dans Ma revanche tant que trois nouveaux exercices autonomes ne sont pas disponibles.'));
 },'teal')));
}
function memo(){
 if(blocked())return home();
 const p=page('Aide-mémoire');back(p);
 for(const [heading,content] of reference){
  const d=node('details',undefined,'card');d.append(node('summary',heading),node('p',content));p.append(d);
 }
}
function book(){
 if(blocked())return home();
 const p=page('Unser Verbbuch');back(p);
 const search=node('input');search.placeholder='Cherche en allemand ou en français';search.setAttribute('aria-label','Chercher dans le carnet');
 const [orderLabel,order]=select('Ordre',[['source','Ordre du document'],['alpha','Alphabétique']]);
 const [groupLabel,group]=select('Famille',[['','Toutes'],...Object.entries(labels),['particle','Particules séparables']]);
 const [originLabel,origin]=select('Corpus',[['','Tous'],['original','100 du document'],['added','30 ajouts S-Cool']]);
 const list=node('div',undefined,'grid'),selected=new Set(),masked=new Set(),controls=node('div',undefined,'print-hide');
 const selectedOnly=node('input');selectedOnly.type='checkbox';const only=node('label','Afficher seulement les verbes sélectionnés ');only.append(selectedOnly);
 const headings=['Français','Präsens (er)','Präteritum (er)','Perfekt (er)'];
 const selector=()=>verbs.filter(v=>(!selectedOnly.checked||selected.has(v.id))&&(!group.value||v.type===group.value||group.value==='particle'&&v.particle)&&
  (!origin.value||Boolean(v.rank)===(origin.value==='original'))&&[v.fr,v.id].some(x=>x.toLowerCase().includes(search.value.toLowerCase().trim())));
 const display=v=>[v.fr,displayForm(v,'present',2),displayForm(v,'past',2),v.aux.map(a=>byId[a].present[2]).join(' / ')+' '+v.part];
 function render(print=null){
  list.replaceChildren();
  const values=selector().sort(order.value==='alpha'?(a,b)=>a.id.localeCompare(b.id,'de'):()=>0);
  for(const v of values){
   const card=node('article',undefined,'card');
   card.append(node('h3',v.id),node('p',(v.rank?v.rank+' · Document original':'Ajout S-Cool')+' · '+labels[v.type],'muted'));
   display(v).forEach((text,i)=>{
    const line=node('p');line.append(node('strong',headings[i]+' · '));
    const revealed=()=>line.replaceChildren(node('strong',headings[i]+' · '),document.createTextNode(text));
    if(masked.has(i)&&print!=='answers'){
     if(print==='worksheet')line.append(node('span',' ','blank-line'));
     else line.append(button('Voir',revealed,'utility'));
    }else revealed();
    card.append(line);
   });
   if(!print){
    const d=node('details');d.append(node('summary','Conjugaison complète'));
    persons.forEach((pronoun,i)=>d.append(node('p',pronoun+' · '+displayForm(v,'present',i)+' · '+displayForm(v,'past',i))));
    card.append(d,row(button(selected.has(v.id)?'Retirer':'Sélectionner',()=>{if(selected.has(v.id))selected.delete(v.id);else selected.add(v.id);render();},'utility'),button('Écouter',()=>speak(v.id),'utility')));
   }
   list.append(card);
  }
 }
 search.oninput=order.onchange=origin.onchange=group.onchange=selectedOnly.onchange=()=>render();
 const masks=row(...headings.map((name,i)=>{
  const b=button(name,()=>{if(masked.has(i))masked.delete(i);else masked.add(i);b.setAttribute('aria-pressed',String(masked.has(i)));render();});
  b.setAttribute('aria-pressed','false');return b;
 }));
 controls.append(search,orderLabel,groupLabel,originLabel,only,node('p','Colonnes à masquer'),masks,row(
  button('Imprimer la fiche',()=>{render('worksheet');window.print();render();},'primary'),
  button('Imprimer le corrigé',()=>{render('answers');window.print();render();},'utility')));
 p.append(controls,list);render();
}
home();
