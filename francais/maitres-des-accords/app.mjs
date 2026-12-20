import {activities,series,bank,remediation,expected,explain,reportedSkill} from './engine.mjs';
import {levels,skills,hints,reason} from './corpus.mjs';
import {notes} from './memo.mjs';
import {profile,read,write,backup,merge} from './storage.mjs';
import {stats,createRun,currentTask,silent,submit,advance} from './session.mjs';

const app=document.querySelector('#app');
const escape=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const data=read(localStorage);
let user=data.profiles.find(p=>p.id===data.active);
const requested=new URLSearchParams(location.search).get('activite');
let activity=Object.hasOwn(activities,requested)?requested:'domino', level=1, size=5, mode='libre', filters={};
let page=requested===activity&&user?'setup':'menu',notice='',reviewKey='',afterProfile=requested===activity?'setup':'menu';
const run=()=>user?.run;
const locked=()=>run()?.mode==='ultime'&&!run().complete;
const issues=()=>Object.entries(user?.pending??{});
const btn=(label,id,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-action="'+id+'" '+attrs+'>'+escape(label)+'</button>';
const val=value=>'data-value="'+escape(value)+'"';
const hero=(title,detail='',compact=false)=>'<header class="hero '+(compact?'compact':'')+'"><b>LES MAÎTRES DES ACCORDS</b><h1 tabindex="-1" id="screen">'+escape(title)+'</h1>'+(detail?'<p>'+escape(detail)+'</p>':'')+'</header>';
const nav=()=>'<nav class="row" aria-label="Navigation">'+btn('Retour aux activités','menu')+'<a class="button quiet" href="../../">Retour au menu S-Cool</a></nav>';
const title=id=>activities[id]?.[0]??'Parcours progressif';
const skillName=id=>skills[id]??'Accord';
const labels={libre:'Entraînement libre',ultime:'Mode ultime',diagnostic:'Diagnostic',parcours:'Parcours progressif',review:'Ma revanche'};
const selects=(choices,current)=>Object.entries(choices).map(([id,name])=>'<option value="'+escape(id)+'" '+(String(current)===id?'selected':'')+'>'+escape(name)+'</option>').join('');
const note=(text,c='neutral')=>'<p class="feedback '+c+'" role="status">'+escape(text)+'</p>';
const cards=()=>Object.entries(activities).map(([id,[name,desc]])=>'<article class="card activity"><img src="images/'+id+'.webp" alt="" width="480" height="270"><div><h2>'+escape(name)+'</h2><p>'+escape(desc)+'</p><a class="button" data-start="'+id+'" href="?activite='+id+'">Choisir l’activité</a></div></article>').join('');

function save(){
 try{write(localStorage,data);}catch{notice='Sauvegarde locale indisponible. Tu peux exporter ton profil avant de quitter.';}
}
function go(next){page=next;render(true);}
function menu(){
 const r=run();
 return hero('Les maîtres des accords','Un mot change, toute la phrase s’adapte !')+
 '<div class="row">'+btn(user?'Profil · '+user.name:'Choisir ou créer un profil','profiles')+'<a href="../../" class="button quiet">Retour au menu S-Cool</a></div>'+
 (r&&!r.complete?'<section class="panel"><h2>Partie enregistrée</h2><p>'+escape(labels[r.mode])+' · Question '+(r.index+1)+' sur '+r.tasks.length+'</p><div class="row">'+btn('Reprendre','resume','primary')+btn('Abandonner la partie','abandon','quiet')+'</div></section>':'')+
 (locked()?note('Reprends ou abandonne le Mode ultime pour retrouver l’aide-mémoire.'):
 '<section class="grid">'+cards()+'</section><section class="panel"><h2>Ton parcours</h2><div class="row">'+btn('Parcours progressif','parcours','primary')+btn('Diagnostic','diagnostic')+btn('Aide-mémoire','memo')+btn('Mes progrès','progress')+btn('Ma revanche','review','teal',issues().length?'':'disabled')+btn('Mode ultime','ultime','dark')+'</div>'+
 (issues().length?'':'<p>Ma revanche s’ouvrira quand une difficulté sera repérée.</p>')+'</section>');
}
function profiles(){
 return hero('Profils locaux','Les profils restent dans ce navigateur. Exporte puis importe une sauvegarde pour changer d’ordinateur.')+
 '<section class="panel"><form id="new-profile"><label>Prénom ou pseudonyme <input name="name" maxlength="60" required autocomplete="off"></label> <button class="primary">Créer un profil</button></form><div class="row">'+
 data.profiles.map(p=>btn(p.name,'profile',p===user?'dark':'',val(p.id))).join('')+'</div><div class="row">'+btn('Exporter ce profil','export','',user?'':'disabled')+btn('Exporter tous les profils','export-all','',data.profiles.length?'':'disabled')+
 '<label>Importer une sauvegarde <input id="import" type="file" accept=".json,application/json"></label>'+btn('Supprimer ce profil','delete','quiet',user?'':'disabled')+'</div></section>'+nav();
}
function setup(){
 const chosen=series({activity,level,size,mode,filters:mode==='libre'?filters:{}});
 const choose=(id,label,items,value)=>'<label>'+label+' <select data-config="'+id+'">'+selects(items,value)+'</select></label>';
 return hero(mode==='libre'?title(activity):labels[mode],mode==='parcours'?'80 % de réussites autonomes valident un niveau.':mode==='ultime'?'Une tentative. Toutes les corrections au bilan.':activities[activity][1])+
 '<section class="panel"><h2>Choisis ton niveau</h2><div class="grid">'+levels.map((s,i)=>btn((i+1)+' · '+s,'level',level===i+1?'dark':'',val(i+1)+' aria-pressed="'+(level===i+1)+'" '+(mode==='parcours'&&i+1>user.level?'disabled':''))).join('')+'</div>'+
 (mode==='parcours'?'':'<div class="row">'+choose('activity','Activité',Object.fromEntries(Object.entries(activities).map(([k,v])=>[k,v[0]])),activity)+choose('size','Questions',{5:'5',10:'10',15:'15',20:'20'},size)+'</div>')+
 (mode==='libre'?'<div class="row">'+choose('skill','Type d’accord',{'':'Tous',...skills},filters.skill??'')+
 choose('gender','Genre',{'':'Tous',masculin:'Masculin',féminin:'Féminin'},filters.gender??'')+
 choose('number','Nombre',{'':'Tous',singulier:'Singulier',pluriel:'Pluriel'},filters.number??'')+
 choose('direction','Transformation',{'':'Toutes',genre:'Genre',nombre:'Nombre',double:'Genre et nombre'},filters.direction??'')+'</div>':'')+
 '<p>'+chosen.length+' '+(chosen.length===1?'question disponible':'questions disponibles')+' pour cette configuration.</p>'+
 btn('C’est parti !','begin','primary',chosen.length?'':'disabled')+'</section>'+nav();
}
function graph(groups,words){
 return '<div class="links">'+groups.map(g=>'<div class="connection"><span class="donor">'+escape(g.from)+'</span><span aria-hidden="true">→</span><span class="receivers">'+g.to.map(i=>escape(words[i])).join(' · ')+'</span><small>'+escape(g.meaning)+'</small></div>').join('')+'</div>';
}
function graphFor(q){
 if(q.t?.graph.length)return graph(q.t.graph,q.t.b);
 if(q.trap&&q.trap.type!=='invariable')return graph([{from:q.trap.from,to:[0],meaning:skillName(q.trap.skill)}],[q.trap.correct]);
 return '';
}
function textControls(q,d){
 if(q.kind==='fields')return '<div class="grid fields">'+q.ids.map((id,i)=>'<label>'+escape(q.labels?.[i]??q.t.a[id])+
 ' <input data-field="'+i+'" autocomplete="off" spellcheck="false" '+(d.done?'readonly':'')+' value="'+escape(d.answer?.[i])+'"></label>').join('')+'</div>';
 if(q.kind==='word')return '<label>Ta réponse <input data-field="answer" autocomplete="off" spellcheck="false" '+(d.done?'readonly':'')+' value="'+escape(d.answer)+'"></label>';
 return '<label>Ta réponse<textarea data-field="answer" class="answer-input" rows="3" spellcheck="false" '+(d.done?'readonly':'')+'>'+escape(d.answer)+'</textarea></label>';
}
function exercise(){
 const r=run(),q=currentTask(r),d=r.draft,quiet=silent(r);
 const task=r.tasks[r.index],result=d.result;
 const section=r.mode==='review'?(r.index<2?'Je m’entraîne':'Je vérifie'):r.mode==='libre'?title(task.activity):labels[r.mode];
 const selected=Array.isArray(d.answer)?d.answer:[];
 const options=q.options??[];
 let answerUI='';
 if(q.kind==='select'||q.kind==='single'){
  answerUI='<div class="row tokens">'+options.map(([id,label],i)=>{
   const active=q.kind==='single'?d.answer===id:selected.includes(id);
   return btn(label,q.kind==='single'?'one':'token',!quiet&&d.done&&active?(result.ok?'good':'warn'):'',val(i)+' aria-pressed="'+active+'" '+(d.done?'disabled':''));
  }).join('')+'</div>';
  if(q.none)answerUI+=btn('Cette phrase ne contient aucune erreur d’accord.','none','', 'aria-pressed="'+(d.answer==='none')+'" '+(d.done?'disabled':''));
  if(q.donor&&!quiet&&selected.length)answerUI+=graph([{from:q.donor,to:selected,meaning:'Tes liens'}],q.t.b);
 }else answerUI=textControls(q,d);
 const context='<p class="phrase">'+escape(q.source)+'</p>';
 const help=q.skill==='transformation'?(q.t?.tokens.find(x=>x.role==='adj')?hints.adj:hints.nom):hints[q.skill];
 const clue=result?.details?.find(x=>!x.ok);
 const hint=clue?hints[clue.role]:help;
 const locating=q.none&&r.step+1<task.steps.length;
 const correctionText=locating?'Mots à corriger · '+expected(q):q.expected;
 const feedback=d.done?'<div class="feedback '+(quiet?'neutral':result.ok?'good':'warn')+'" role="status">'+
 (quiet?'Réponse enregistrée.':'<strong>'+(result.ok?'✓ Bien joué !':'À retravailler')+'</strong><p>'+escape(correctionText)+'</p>'+
 (locating?'':'<p>'+escape(explain(q,result))+'</p>'+graphFor(q)))+'</div>'+btn(r.index===r.tasks.length-1&&r.step===task.steps.length-1?'Voir mon bilan':'Continuer','next','primary'):
 (!quiet&&d.attempts?note('Relis cet accord. '+(hint??hints.transformation),'warn'):'');
 const detail=!quiet&&d.attempts&&!d.done&&result?.details?'<p>Éléments à revoir · '+result.details.filter(x=>!x.ok).map(x=>escape(x.given||'mot manquant')).join(' · ')+'</p>':'';
 return '<div class="row">'+btn('Enregistrer et quitter','leave','quiet')+'</div>'+hero(section,'',true)+
 '<p class="crumb">Question '+(r.index+1)+' sur '+r.tasks.length+(task.steps.length>1?' · Étape '+(r.step+1)+' sur '+task.steps.length:'')+'</p>'+
 '<div class="bar" aria-hidden="true">'+r.tasks.map((_,i)=>'<span class="'+(i<r.index?'done':i===r.index?'current':'')+'"></span>').join('')+'</div>'+
 '<section class="panel"><p class="prompt">'+escape(q.prompt)+'</p>'+context+answerUI+
 (!d.done&&q.kind!=='single'?'<div class="row">'+(q.kind==='select'?btn('Annuler','undo','quiet')+btn('Effacer','clear','quiet'):'')+btn('Valider','validate','primary')+'</div>':'')+
 (!d.done&&!quiet?'<p class="crumb">'+(2-d.attempts)+' '+(d.attempts?'tentative disponible':'tentatives disponibles')+'</p>':'')+feedback+detail+
 (!d.done&&!quiet?'<details id="help" '+(d.helpOpen?'open':'')+'><summary>Explique-moi</summary><p>'+escape(help??hints.transformation)+'</p><p>'+escape(notes[q.skill==='verbe'?3:q.skill==='avoir'?10:q.skill==='être'?9:0][2])+'</p>'+(task.activity==='chaines'&&task.level===1?graphFor(q):'')+'</details>':'')+'</section>';
}
function balance(){
 const r=run(), count=k=>r.results.filter(x=>x.status===k).length,score=count('auto');
 const properties=[...new Set(r.results.map(reportedSkill))];
 const bySkill=properties.map(k=>{const records=r.results.filter(x=>reportedSkill(x)===k);
  return '<dt>'+escape(skillName(k))+'</dt><dd>'+records.filter(x=>x.status==='auto').length+' / '+records.length+'</dd>';}).join('');
 const suggested=r.results.filter(x=>x.status==='fail').map(x=>x.skill).some(x=>['det','nom','adj'].includes(x))?1:r.results.some(x=>x.status==='fail'&&x.skill==='verbe')?3:4;
 return hero(r.mode==='ultime'?'Épreuve terminée !':r.mode==='diagnostic'?'Ton diagnostic':'Session terminée !')+
 '<section class="panel"><h2>Réussites autonomes</h2><p class="score">'+score+' / '+r.results.length+'</p><dl>'+Object.entries(stats).map(([k,v])=>'<dt>'+escape(v)+'</dt><dd>'+count(k)+'</dd>').join('')+'</dl>'+
 (r.mode==='parcours'?'<p>'+(score/r.results.length>=.8?'Niveau validé.':'Tu peux refaire ce niveau.')+'</p>':'')+
 (r.mode==='diagnostic'?'<p>Point de départ suggéré · niveau '+suggested+'. Ce bilan donne quelques repères pour l’entraînement.</p>':'')+'<dl>'+bySkill+'</dl></section>'+
 '<section class="panel"><h2>Retour sur tes réponses</h2>'+r.results.map(x=>'<article class="card"><h3>'+escape(skillName(reportedSkill(x)))+'</h3><p>'+escape(x.source)+'</p><p>'+escape(x.prompt)+'</p>'+
 '<p class="feedback '+(x.status==='fail'?'warn':'good')+'">Ta réponse · '+escape(x.answer)+'</p><p>Réponse attendue · '+escape(x.expected)+'</p>'+
 (x.sentence&&x.sentence!==x.expected&&x.sentence!==x.source?'<p>Phrase transformée · '+escape(x.sentence)+'</p>':'')+
 '<p>'+escape(x.explanation)+'</p>'+(x.details&&x.status==='fail'?'<ul>'+x.details.map(d=>'<li>'+escape(d.given||'—')+(d.ok?' ✓':' → '+escape(d.expected))+'</li>').join('')+'</ul>':'')+'</article>').join('')+'</section>'+
 '<div class="row">'+btn('Mes progrès','progress')+btn('Ma revanche','review','teal',issues().length?'':'disabled')+'</div>'+nav();
}
const memo=()=>hero('Aide-mémoire')+'<div class="grid">'+notes.map(([t,rule,example,links,method])=>'<article class="card"><h2>'+escape(t)+'</h2><p>'+escape(rule)+'</p><p class="phrase">'+escape(example)+'</p><p class="donor">'+escape(links)+'</p><p>'+escape(method)+'</p></article>').join('')+'</div>'+nav();
const reviewLabels={det:'Je cherche comment accorder le déterminant.',nom:'Je cherche la bonne forme du nom.',adj:'Je cherche comment accorder l’adjectif.',verbe:'J’oublie d’accorder le verbe avec son sujet.',donneur:'Je cherche quel mot ou groupe commande l’accord.',stable:'Je modifie des mots qui doivent rester identiques.',repère:'J’ai du mal à repérer les erreurs.'};
const reviewLabel=k=>reviewLabels[k]??skillName(k)+' · à revoir';
function review(){
 const problem=user.pending[reviewKey];
 if(!problem)return hero('Ma revanche')+'<div class="grid">'+issues().map(([k])=>btn(reviewLabel(k),'review-pick','',val(k))).join('')+'</div>'+nav();
 const examples=remediation(problem);
 return hero('Je comprends')+'<section class="panel"><h2>'+escape(reviewLabel(reviewKey))+'</h2><p class="phrase">'+escape(problem.source)+'</p><p>Ta réponse · '+escape(problem.answer)+'</p><p>Forme attendue · '+escape(problem.expected)+'</p><p>'+escape(problem.explanation)+'</p>'+
 (problem.graph.length?graph(problem.graph,problem.words):'')+
 (examples.length>=4?'<p>Nouvel exemple · '+escape(examples[0].steps[0].source)+'</p>'+btn('Je m’entraîne','review-begin','primary'):'<p>Cette difficulté reste enregistrée.</p>')+'</section>'+nav();
}
function progress(){
 const aggregate=(label,key)=>{
  const groups=user.records.reduce((out,r)=>{const k=key(r);if(!k)return out;const tally=out[k]??={auto:0,retry:0,help:0,fail:0};tally[r.status]++;return out;},Object.create(null));
  return '<h2>'+escape(label)+'</h2><dl>'+Object.entries(groups).map(([k,v])=>'<dt>'+escape(k)+'</dt><dd>'+Object.keys(stats).map(s=>v[s]).join(' / ')+'</dd>').join('')+'</dl>';
 };
 return hero('Mes progrès')+'<section class="panel"><p>Autonomes / deuxième essai / avec aide / à retravailler</p>'+
 aggregate('Types d’accord',r=>skillName(reportedSkill(r)))+aggregate('Activités',r=>title(r.activity))+aggregate('Niveaux',r=>'Niveau '+r.level)+aggregate('Transformations',r=>r.direction)+
 '<h2>Difficultés actuelles</h2>'+issues().map(([k,r])=>'<p>'+escape(reviewLabel(k))+' · '+r.times+'</p>').join('')+'</section>'+nav();
}
function render(focus=false){
 if(locked()&&!['game','menu','profiles'].includes(page))page='menu';
 const renderer={menu,profiles,setup,game:exercise,balance,memo,review,progress};
 app.innerHTML=(notice?note(notice):'')+renderer[page]();
 if(focus)app.querySelector('#screen')?.focus();
}
function requireProfile(next='menu'){
 if(user)return true;
 afterProfile=next;
 notice='Crée un profil pour enregistrer ta progression.';
 go('profiles');return false;
}
function activate(id){data.active=id;user=data.profiles.find(p=>p.id===id);save();}
function begin(tasks,newMode=mode,extra={}){
 if(!tasks.length)return;
 if(run()&&!run().complete&&!confirm('Abandonner la partie enregistrée et commencer cette série ?'))return;
 user.run=createRun(newMode,activity,level,tasks,extra);save();go('game');
}
function download(profiles){
 const file=URL.createObjectURL(new Blob([JSON.stringify(backup(profiles),null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.href=file;link.download='scool-maitres-des-accords.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(file),1000);
}
app.addEventListener('submit',e=>{
 if(e.target.id!=='new-profile')return;
 e.preventDefault();
 const name=new FormData(e.target).get('name').trim();
 if(!name)return;
 const p=profile(name);data.profiles.push(p);activate(p.id);notice='';
 go(afterProfile);afterProfile='menu';
});
app.addEventListener('input',e=>{
 if(page!=='game'||!e.target.dataset.field)return;
 const d=run().draft, id=e.target.dataset.field;
 if(id==='answer')d.answer=e.target.value;
 else{d.answer??={};d.answer[id]=e.target.value;}
 save();
});
app.addEventListener('change',async e=>{
 const k=e.target.dataset.config;
 if(k){
  if(k==='activity'){activity=e.target.value;filters={};if(activity==='piege')level=Math.max(level,4);}
  else if(k==='size')size=Number(e.target.value);
  else filters[k]=e.target.value;
  render();app.querySelector('[data-config="'+k+'"]')?.focus();
 }
 if(e.target.id==='import'&&e.target.files[0]){
  try{const n=merge(data,JSON.parse(await e.target.files[0].text()));if(!user)activate(data.profiles[0]?.id??null);notice=n+' profil(s) importé(s).';save();}
  catch(err){notice=err.message;}
  render();
 }
});
app.addEventListener('toggle',e=>{
 if(page==='game'&&e.target.id==='help'&&!silent(run())){
  run().draft.helpOpen=e.target.open;
  if(e.target.open)run().draft.help=true;
  save();
 }
},true);
app.addEventListener('click',e=>{
 const link=e.target.closest('[data-start]');
 if(link){
  e.preventDefault();
  activity=link.dataset.start;level=activity==='piege'?4:1;mode='libre';filters={};size=5;
  if(requireProfile('setup'))go('setup');return;
 }
 const b=e.target.closest('[data-action]');
 if(!b)return;
 const {action:id,value}=b.dataset,r=run(),q=r&&currentTask(r),d=r?.draft;
 notice='';
 switch(id){
 case 'menu':case 'leave':go('menu');break;
 case 'profiles':go('profiles');break;
 case 'profile':activate(value);go('menu');break;
 case 'delete':
  if(confirm('Supprimer définitivement le profil « '+user.name+' » ?')){
   data.profiles=data.profiles.filter(p=>p!==user);activate(data.profiles[0]?.id??null);render();
  }break;
 case 'export':download([user]);break;
 case 'export-all':download(data.profiles);break;
 case 'resume':go('game');break;
 case 'abandon':if(confirm('Abandonner cette partie ? Les résultats déjà enregistrés seront conservés.')){user.run=null;save();go('menu');}break;
 case 'memo':go('memo');break;
 case 'progress':if(requireProfile())go('progress');break;
 case 'parcours':case 'ultime':
  if(requireProfile()){mode=id;level=id==='parcours'?user.level:Math.max(1,level);filters={};go('setup');}break;
 case 'level':level=Number(value);render();app.querySelector('[data-action="level"][data-value="'+value+'"]')?.focus();break;
 case 'begin':begin(series({activity,level,size,mode,filters:mode==='libre'?filters:{}}));break;
 case 'diagnostic':if(requireProfile())begin(series({mode:'diagnostic'}),'diagnostic');break;
 case 'review':reviewKey='';go('review');break;
 case 'review-pick':reviewKey=value;go('review');break;
 case 'review-begin':{const tasks=remediation(user.pending[reviewKey]);if(tasks.length>=4)begin(tasks,'review',{reviewKey});break;}
 case 'token':case 'none':case 'undo':case 'clear':
  if(!d.done){
   if(id==='undo'){if(d.history.length)d.answer=d.history.pop();}
   else{
    d.history.push(d.answer);
    const prior=Array.isArray(d.answer)?d.answer:[];
    const token=q.options?.[Number(value)]?.[0];
    d.answer=id==='none'?'none':id==='clear'?null:prior.includes(token)?prior.filter(i=>i!==token):[...prior,token];
   }
   save();render();app.querySelector('[data-action="'+id+'"]'+(value===undefined?'':'[data-value="'+value+'"]'))?.focus();
  }break;
 case 'one':case 'validate':
  if(id==='one')d.answer=q.options[Number(value)][0];
  if(!submit(user,r))notice='Termine ta réponse avant de valider.';
  save();render();app.querySelector('[data-action="next"],[data-action="validate"],.tokens button:not(:disabled)')?.focus();break;
 case 'next':advance(user,r);save();go(r.complete?'balance':'game');break;
 }
});
if(requested==='piege')level=4;
render();
