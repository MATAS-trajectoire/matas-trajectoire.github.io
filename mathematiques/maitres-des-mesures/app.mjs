import {interactiveModel} from './models.mjs';
import {element as el,action,link,row} from '../grand-atlas/ui.mjs';
import {families,decimal,unit,positions} from './conversion.mjs';
import {reference,activityNames} from './content.mjs';
import {pathway,skills} from './exercises.mjs';
import {choice,discovery,displayTable,commaTool,assessmentAnswer} from './table.mjs';
import {load,save,backup,merge,fresh,prepare,start,advance,submit,silent} from './state.mjs';

const root=document.querySelector('#app'),notice=document.querySelector('#notice');
const db=load(localStorage);
let profile=db.profiles.find(p=>p.id===db.active);
const familyOptions=[['mixte','Toutes les familles'],...Object.entries(families).map(([id,f])=>[id,f.name])];
const activityOptions=[['mixte','Série variée'],...Object.entries(activityNames)];
const atlas=id=>'../grand-atlas/#notion/convertir-'+id;
const presets={
 debut:{activity:'convertir',level:1,numbers:'entiers'},longueur:{family:'longueur'},masse:{family:'masse'},capacite:{family:'capacite'},
 decimaux:{activity:'convertir',level:3,numbers:'decimaux'},mixte:{family:'mixte',activity:'mixte'}
};
function persist(){
 try{save(localStorage,db);}catch{notice.textContent='La sauvegarde locale a échoué. Exporte ton profil pour conserver tes réponses.';}
}
function view(title){
 root.replaceChildren();window.scrollTo(0,0);
 const section=el('section',undefined,'panel');section.append(el('h2',title));root.append(section);return section;
}
function go(hash){if(location.hash===hash)render();else location.hash=hash;}
const back=p=>p.append(link('Retour aux activités','#'));
const isActive=()=>profile?.run&&!profile.run.complete;
const locked=()=>isActive()&&silent(profile.run);
const tools=p=>p.append(row(link(profile?'Profil · '+profile.name:'Créer un profil','#profils'),link('Mes progrès','#progres'),link('Ma revanche','#revanche')));
function home(){
 const p=view('Conversions de mesures');
 if(locked()){
  p.append(el('p','Une évaluation est en cours.'),link('Reprendre la série','#serie'),
   action('Abandonner la série',()=>{if(confirm('Abandonner cette série ?')){profile.run=null;persist();home();}},'quiet'));return;
 }
 tools(p);
 if(isActive())p.append(row(link('Reprendre la série','#serie')));
 const cover=el('img',undefined,'atlas-art');cover.src='mesures.webp';cover.alt='';cover.width=1040;cover.height=347;p.append(cover);
 const grid=el('div',undefined,'grid');
 for(const [id,f] of Object.entries(families)){
  const card=el('article',undefined,'card');card.append(el('h3',f.name),row(link('Découvrir','#decouvrir/'+id),link('S’entraîner','#entrainer/'+id)));grid.append(card);
 }
 p.append(grid,row(link('Parcours progressif','#parcours'),link('Entraînement libre','#entrainer'),link('Diagnostic','#diagnostic'),link('Mon aide-mémoire','#memo'),link('Mode ultime','#ultime')));
 const activities=el('div',undefined,'grid');
 for(const [id,name] of Object.entries(activityNames)){const card=el('article',undefined,'card');card.append(link(name,'#entrainer/mixte/'+id));activities.append(card);}
 p.append(el('h3','Les neuf activités'),activities);
}
function access(){
 if(profile)return true;
 notice.textContent='Choisis ou crée un profil pour sauvegarder tes exercices.';go('#profils');return false;
}
function launch(config,mode){
 if(!access())return false;
 const tasks=prepare(profile,config,mode);
 if(!tasks.length){notice.textContent='Aucune question pour ces réglages. Choisis d’autres unités ou un autre niveau.';return false;}
 if(tasks.length<config.count&&!confirm(`Ces réglages permettent ${tasks.length} questions différentes. Commencer la série courte ?`))return false;
 if(isActive()&&!confirm('Remplacer la série en cours ?'))return false;
 notice.textContent='';
 profile.configs[mode]=config;start(profile,config,mode,tasks);persist();go('#serie');return true;
}
function setup(mode,id,activity){
 const p=view(mode==='ultime'?'Mode ultime':mode==='parcours'?'Parcours progressif':'Entraînement libre');back(p);
 const old=profile?.configs[mode]??{};
 const [fLabel,f]=choice('Famille d’unités',familyOptions,activity==='pont'?'pont':id||old.family||'mixte',update);
 const [aLabel,a]=choice('Activité',activityOptions,activity||old.activity||'mixte',()=>{if(a.value==='pont')f.value='pont';update();});
 const [lLabel,l]=choice('Niveau',[['1','Entiers · unités voisines'],['2','Entiers · unités éloignées'],['3','Nombres décimaux'],['4','Résultat inférieur à une unité'],['5','Zéros de positionnement']],String(old.level??3));
 const [nLabel,n]=choice('Nombres',[['auto','Selon le niveau'],['entiers','Entiers'],['decimaux','Décimaux']],old.numbers??'auto');
 const [dLabel,d]=choice('Sens',[['','Dans les deux sens'],['petite','Vers une unité plus petite'],['grande','Vers une unité plus grande']],old.direction??'');
 const [cLabel,c]=choice('Nombre de questions',[5,10,15,20].map(i=>[i,i]),String(old.count??5));
 const [fmtLabel,fmt]=choice('Réponse pour L’unité disparue',[['mixte','Variée'],['ecrit','Écrite'],['qcm','QCM']],old.format??'mixte');
 const units=el('fieldset'),route=el('div'),status=el('p');status.setAttribute('role','status');
 let selected=[];
 function update(){
  units.replaceChildren();selected=[];
  if(f.value==='mixte'&&mode!=='parcours'){
   units.append(el('legend','Familles à mélanger'));
   for(const [id,family] of Object.entries(families)){
    const label=el('label',family.name),box=el('input');box.type='checkbox';box.value=id;
    box.checked=!old.families?.length||old.families.includes(id);
    label.prepend(box);label.className='unit-check';units.append(label);selected.push(box);
   }
  }
  if(f.value!=='mixte'&&mode!=='parcours'){
   units.append(el('legend','Unités à travailler'));
   for(const u of families[f.value].units){
    const label=el('label',u.symbol),box=el('input');box.type='checkbox';box.value=u.symbol;box.checked=f.value!==old.family||!old.units?.length||old.units.includes(u.symbol);
    label.prepend(box);label.className='unit-check';units.append(label);selected.push(box);
   }
  }
  if(mode==='parcours'){
   route.replaceChildren();
   const done=profile?.milestones[f.value]??0;
   pathway(f.value).forEach(([label,activities,level],i)=>{
    route.append(row(action((i<done?'✓ ':'')+(i+1)+' · '+label,()=>launch({family:f.value,activity:activities[0],level,count:5,step:i},mode),'',i>done)));
   });
  }
 }
 p.append(fLabel);
 if(mode==='parcours'){p.append(el('p','Pour débloquer l’étape suivante, vise au moins 80 % de réussites au premier essai.'),route);update();return;}
 if(mode==='ultime')p.append(el('p','Une seule tentative. Les corrections sont regroupées au bilan.'));
 else p.append(row(...Object.keys(presets).map((name,i)=>action(['Je débute','Je révise les longueurs','Je révise les masses','Je révise les capacités','Je travaille les décimaux','Je mélange toutes les unités'][i],()=>{
  const preset=presets[name];if(preset.family)f.value=preset.family;if(preset.activity)a.value=preset.activity;if(preset.level)l.value=preset.level;if(preset.numbers)n.value=preset.numbers;update();
 },'quiet'))));
 p.append(row(aLabel,lLabel,nLabel,dLabel,cLabel,fmtLabel),units,status,action('Commencer',()=>{
  const subset=selected.filter(x=>x.checked).map(x=>x.value);
  if(!subset.length){status.textContent='Choisis au moins une unité.';return;}
  if(Number(l.value)===4&&d.value==='petite'){status.textContent='Pour ce niveau, choisis le sens « Vers une unité plus grande » ou les deux sens.';return;}
  launch({family:f.value,activity:a.value,level:Number(l.value),numbers:n.value,direction:d.value,count:Number(c.value),format:fmt.value,units:f.value==='mixte'?[]:subset,families:f.value==='mixte'?subset:undefined},mode);
 },'primary'));
 update();
}
function diagnose(){
 const p=view('Diagnostic');back(p);
 const [label,select]=choice('Périmètre du diagnostic',[['mission1','Longueurs, masses et capacités'],['mission2','Aires, volumes et correspondances'],['tout','Toutes les familles']],'mission2');
 p.append(el('p','Huit questions par famille. Les réponses sont expliquées au bilan.'),label,
  action('Commencer le diagnostic',()=>{
   const families=select.value==='mission1'?['longueur','masse','capacite']:select.value==='mission2'?['aire','volume','pont']:undefined;
   launch({family:'mixte',families,activity:'mixte',count:families?24:48},'diagnostic');
  },'primary'));
}
const hint=(q)=>q.kind==='table'?'Place le chiffre des unités dans la colonne de départ. Vérifie ensuite les rangs et les zéros nécessaires.':q.kind==='comma'?'Compare la puissance de dix des deux unités. Une unité plus petite demande davantage de petits morceaux.':
 q.skill==='estimer'?'Imagine l’objet à côté d’une règle, d’une masse ou d’un récipient familier.':q.skill==='problemes'?'Exprime d’abord les mesures dans une même unité. Repère ensuite l’opération demandée.':
 q.skill==='reparer'?'Compare les deux unités puis vérifie le facteur et le sens de la conversion.':'Exprime 1 unité de départ dans l’unité d’arrivée. Compare ensuite ce facteur avec celui que tu as utilisé.';
function exercise(){
 if(!profile?.run){home();return;}
 const r=profile.run,q=r.tasks[r.index],p=view(r.complete?'Bilan':activityNames[q.activity]);
 p.append(row(link('Enregistrer et quitter','#')));
 if(r.complete){
  const successes=r.results.filter(x=>x.status==='auto');
  p.append(el('p',successes.length+' / '+r.results.length+' réussites autonomes','math'),
   el('p',r.results.filter(x=>x.status==='retry').length+' réussite(s) au deuxième essai.'));
  if(r.mode==='diagnostic'){
   const summary=el('section');summary.append(el('h3','Compétences observées'));
   for(const [key,label] of Object.entries(skills)){
    const group=r.results.filter(x=>x.task.skill===key);
    summary.append(el('p',label+' · '+(group.length?group.filter(x=>x.status==='auto').length+'/'+group.length:'Non évaluée')));
   }
   const first=r.results.find(x=>x.status==='fail');
   if(first)summary.append(link('Parcours conseillé · '+families[first.task.family].name,'#parcours/'+first.task.family));
   p.append(summary);
  }
  for(const answer of r.results){
   const entry=el('details');
   const response=['ultime','diagnostic'].includes(r.mode)?assessmentAnswer(answer):el('p','Ta réponse · '+answer.answer);
   entry.append(el('summary',answer.task.prompt),response,el('p',answer.task.explain));p.append(entry);
  }
  if(r.mode==='revanche')p.append(action('Je vérifie',()=>launch(r.config,'verification'),'primary'));
  p.append(row(link('Ma revanche','#revanche'),link('Mes progrès','#progres')));return;
 }
 p.append(el('p',`Question ${r.index+1} sur ${r.tasks.length}`),el('p',q.prompt,'prompt'));
 const form=el('form'),feedback=el('p');feedback.setAttribute('role','status');
 const check=()=>{
  if(submit(profile)){persist();exercise();}
  else feedback.textContent='Entre une réponse ou fais la manipulation avant de valider.';
 };
 form.onsubmit=e=>{e.preventDefault();check();};
 if(q.kind==='choice'){
  form.append(row(...q.choices.map(x=>{
   const button=action(x,()=>{r.input=x;check();});button.disabled=r.checked;return button;
  })));
 }else{
  if(q.kind==='table')form.append(displayTable(q.family,q.cells,unit(q.family,q.from),unit(q.family,q.to),
   {values:r.values,disabled:r.checked,change:(rank,value)=>{r.values[rank]=value;persist();}}));
  else if(q.kind==='comma')form.append(commaTool(q,r,persist));
  else{
   const label=el('label','Ta réponse'),field=el('input');field.inputMode=q.kind==='number'?'decimal':'text';field.value=r.input;field.disabled=r.checked;field.oninput=()=>{r.input=field.value;persist();};label.append(field);form.append(label);
  }
  const button=el('button','Valider','primary');button.disabled=r.checked;form.append(button);
 }
 p.append(form,feedback);
 if(r.attempts&&!r.checked)p.append(el('p',hint(q)+' Tu peux encore essayer.','feedback'));
 if(!silent(r)&&!r.checked)p.append(link('Ouvrir la fiche de l’Atlas',atlas(q.family)));
 if(r.checked){
  p.append(el('p',silent(r)?'Réponse enregistrée.':(r.results.at(-1).status==='fail'?'Correction · ':'✓ ')+q.explain,'feedback'));
  if(!silent(r)&&q.kind==='table')p.append(displayTable(q.family,q.cells,unit(q.family,q.from),unit(q.family,q.to)));
  p.append(action('Continuer',()=>{advance(profile);persist();exercise();},'primary'));
 }
}
function discover(id){
 const p=view(reference[id].title);back(p);
 const data=reference[id];p.append(el('p',data.formal),el('p',data.example,'math'));
 for(const [label,text] of [['Explique-moi autrement',data.other],['Fais-moi comprendre simplement',data.simple]]){
  const box=el('details');box.append(el('summary',label),el('p',text));p.append(box);
 }
 p.append(discovery(id,data),row(link('Fiche du Grand Atlas',atlas(id)),id==='pont'?link('Jouer au Pont des mesures','#entrainer/pont/pont'):link('Placer les chiffres dans un exercice','#entrainer/'+id+'/tableau')));
}
function memo(){
 const p=view('Mon aide-mémoire');back(p);
 p.append(action('Imprimer',()=>window.print(),'print-control'),el('p','Place le chiffre des unités dans la colonne de départ. Pour convertir, lis les mêmes chiffres avec la virgule après la colonne d’arrivée.'));
 for(const [id,data] of Object.entries(reference)){
  const wrapper=el('section',undefined,'lesson-section'),d=decimal(data.value);
  wrapper.append(el('h3',data.title),el('p',data.formal),el('p',data.example,'math'),
   displayTable(id,positions(d,unit(id,data.from),unit(id,data.to),families[id].units,families[id].width),unit(id,data.from),unit(id,data.to)),
   el('p',data.steps.join(' ')),el('p',data.trap),el('p',data.simple),link('Fiche complète de l’Atlas',atlas(id)));
  p.append(wrapper);
 }
}
function download(name,content){
 const url=URL.createObjectURL(new Blob([content],{type:'application/json'})),a=el('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function profiles(){
 const p=view('Profils locaux');back(p);
 p.append(el('p','Les profils sont enregistrés dans ce navigateur. Pour les utiliser sur un autre appareil, exporte-les puis importe le fichier.'));
 const form=el('form'),label=el('label','Prénom ou pseudonyme'),input=el('input');input.required=true;input.maxLength=48;
 label.append(input);form.append(label,el('button','Créer un profil','primary'));
 form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name)return;profile=fresh(name);db.profiles.push(profile);db.active=profile.id;persist();notice.textContent='';go('#');};p.append(form);
 for(const user of db.profiles)p.append(row(el('strong',user.name),action('Choisir',()=>{profile=user;db.active=user.id;persist();go('#');}),
  action('Exporter',()=>download('profil-mesures.json',backup([user])),'quiet')));
 if(db.profiles.length)p.append(action('Tout exporter',()=>download('profils-mesures.json',backup(db.profiles)),'quiet'));
 const file=el('input'),upload=el('label','Importer des profils');file.type='file';file.accept='.json,application/json';upload.append(file);p.append(upload);
 file.onchange=async()=>{if(!file.files.length)return;try{merge(db,await file.files[0].text());persist();profiles();notice.textContent='Profils importés.';}catch{notice.textContent='Ce fichier est incompatible.';}};
}
function review(){
 const p=view('Ma revanche');back(p);
 const entries=Object.values(profile?.pending??{});
 if(!entries.length)p.append(el('p','Les difficultés rencontrées pendant tes séries apparaîtront ici.'));
 for(const {task,answer} of entries){
  const panel=el('details');panel.append(el('summary',families[task.family].name+' · '+skills[task.skill]),el('p','Je comprends'),el('p',task.prompt),el('p','Ta réponse · '+answer),el('p',task.explain),
   row(link('Manipuler dans l’Atlas',atlas(task.family)+'/manipuler'),action('Je m’entraîne',()=>launch({
    family:task.family,activity:task.activity,count:5,level:task.skill==='grande'?4:task.skill==='zeros'?5:3,
    direction:['petite','grande'].includes(task.skill)?task.skill:'',
    skill:task.skill
   },'revanche'),'primary')));
  if(families[task.family].width>1)panel.insertBefore(interactiveModel(task.family),panel.lastChild);
  p.append(panel);
 }
}
function progress(){
 const p=view('Mes progrès');back(p);
 p.append(el('p','Une compétence est consolidée après trois productions autonomes distinctes en vérification, sans difficulté en attente.'));
 for(const [id,f] of Object.entries(families)){
  const section=el('section',undefined,'lesson-section');section.append(el('h3',f.name));
  for(const [key,label] of Object.entries(skills)){
   const rows=(profile?.records??[]).filter(r=>r.task.family===id&&r.task.skill===key);
   const auto=rows.filter(r=>r.writing&&r.status==='auto');
   const verified=new Set(auto.filter(r=>['ultime','verification'].includes(r.mode)).map(r=>r.task.prompt));
   const retries=rows.filter(r=>r.status==='retry').length;
   const state=profile?.pending[id+':'+key]?'Difficulté identifiée':verified.size>=3?'Compétence consolidée':
    rows.some(r=>r.status==='auto')?'Réussite autonome':rows.length?'En cours d’acquisition':'Non travaillé';
   section.append(el('p',`${label} · ${state} · ${auto.length} production(s) autonome(s), ${retries} après correction`));
  }
  p.append(section);
 }
}
function render(){
 const [where,id,activity]=location.hash.slice(1).split('/');
 if(locked()&&where!=='serie'){home();return;}
 if(where==='serie')exercise();
 else if(where==='decouvrir'&&Object.hasOwn(reference,id))discover(id);
 else if(['entrainer','ultime','parcours'].includes(where))setup(where==='entrainer'?'libre':where,Object.hasOwn(families,id)||id==='mixte'?id:undefined,Object.hasOwn(activityNames,activity)?activity:undefined);
 else if(where==='diagnostic')diagnose();
 else if(where==='profils')profiles();
 else if(where==='memo')memo();
 else if(where==='revanche')review();
 else if(where==='progres')progress();
 else home();
}
window.addEventListener('hashchange',render);render();
