import {lookup,functions,levels,levelFocus,surface} from './corpus.mjs';
import {activities,catalog,createSeries,name,correction,reviewPool,difficultyLabel,shuffle,ultimateBuilderClues,ultimateBuilderPrompt,ultimateBuilderFeedback} from './engine.mjs';
import {read,write,profile,backup,merge} from './storage.mjs';
import {createRun,submit,advance,silent,stats} from './session.mjs';
import {cap} from './transformations.mjs';

const app=document.querySelector('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const data=read(localStorage);
let current=data.profiles.find(p=>p.id===data.active);
const params=new URLSearchParams(location.search);
const requested=params.get('activite');
let activity=Object.hasOwn(activities,requested)?requested:'detective';
let view=requested===activity?'setup':'menu';
let level=1, filter=[], mode='libre', chosenReview=null, message='';
const library='<a class="button quiet" href="../../">Retour au menu S-Cool</a>';
const action=(label,id,cls='',more='')=>'<button type="button" class="'+cls+'" data-action="'+id+'" '+more+'>'+label+'</button>';
const chip=(label,role)=>'<span class="syntax '+esc(role)+'">'+esc(label)+'</span>';
const run=()=>current?.run;
const save=()=>{try{write(localStorage,data);}catch{message='La sauvegarde locale n’a pas pu être enregistrée. Exporte le profil avant de quitter.';}};
const go=(next)=>{view=next;render(true);};
const header=(title,detail='',compact=false)=>'<header class="hero '+(compact?'compact':'')+'"><b>LES MAÎTRES DE LA PHRASE</b><h1 id="screen" tabindex="-1">'+title+'</h1>'+(detail?'<p>'+detail+'</p>':'')+'</header>';
const profileInfo=()=>'<p>Les profils sont enregistrés dans ce navigateur. Pour reprendre sur un autre ordinateur, exporte puis importe la sauvegarde.</p>';
const pending=()=>Object.values(current?.pending??{});
const availableReview=()=>pending().length>0;
const titleFor=a=>activities[a]?.[0]??'Parcours progressif';
const locked=()=>run()?.mode==='ultime'&&!run().complete;
const nav=()=>'<nav class="row" aria-label="Navigation">'+action('Retour aux activités','menu')+library+'</nav>';
const options=map=>Object.entries(map).map(([id,label])=>'<option value="'+esc(id)+'">'+esc(label)+'</option>').join('');
function profiles(){
 return header('Profils locaux')+profileInfo()+'<section class="panel"><form id="new-profile"><label>Prénom ou pseudonyme <input name="name" required maxlength="60" autocomplete="off"></label> <button class="primary">Créer un profil</button></form>'+
 '<div class="row">'+data.profiles.map(p=>action(esc(p.name),'profile','','data-value="'+esc(p.id)+'" aria-pressed="'+(p===current)+'"')).join('')+'</div>'+
 '<div class="row">'+action('Exporter ce profil','export','',current?'':'disabled')+action('Exporter tous les profils','export-all','',data.profiles.length?'':'disabled')+
 '<label>Importer une sauvegarde individuelle ou collective <input id="import" type="file" accept=".json,application/json"></label>'+
 action('Supprimer ce profil','delete','quiet',current?'':'disabled')+'</div></section>'+nav();
}
function menu(){
 const cards=Object.entries(activities).map(([id,[title,description]])=>'<article class="card activity"><img src="images/'+id+'.webp" alt="" width="480" height="270"><div><h2>'+title+'</h2><p>'+description+'</p><a class="button" href="?activite='+id+'" data-start="'+id+'">Choisir l’activité</a></div></article>').join('');
 return header('Les maîtres de la phrase','Observe les groupes, découvre leur rôle et transforme la phrase.')+
 '<div class="row">'+action(current?'Profil · '+esc(current.name):'Choisir ou créer un profil','profiles')+library+'</div>'+
 (run()&&!run().complete?'<section class="panel"><h2>Partie enregistrée</h2><p>'+esc(titleFor(run().activity))+' · Question '+(run().index+1)+' sur '+run().tasks.length+'</p><div class="row">'+action('Reprendre','resume','primary')+action('Abandonner cette partie','abandon','quiet')+'</div></section>':'')+
 (locked()?'<p class="feedback neutral">Reprends ou termine le Mode ultime pour retrouver les aides et les entraînements.</p>':
 '<section class="grid">'+cards+'</section><section class="panel"><h2>Ton parcours</h2><div class="row">'+
 action('Parcours progressif','parcours','primary')+action('Diagnostic','diagnostic')+action('Mes progrès','progress')+action('Aide-mémoire','memo')+
 action('Ma revanche','review','teal',availableReview()?'':'disabled')+action('Mode ultime','ultime','dark')+'</div>'+
 (availableReview()?'':'<p>Ma revanche sera disponible après une difficulté repérée.</p>')+'</section>');
}
function setup(){
 const sets=catalog(activity,level,mode==='ultime');
 const skills=[...new Set(sets.flatMap(t=>t.steps.flatMap(q=>[q.skill,...(q.tracks??[])])))].filter(k=>Object.hasOwn(functions,k));
 const visible=catalog(activity,level,mode==='ultime',mode==='libre'?filter:[]);
 return header(mode==='ultime'?'Mode ultime':mode==='parcours'?'Parcours progressif':esc(titleFor(activity)),mode==='ultime'?'Une réponse par tâche. Tu découvriras les corrections au bilan.':mode==='parcours'?'80 % de réussites autonomes pour valider un niveau.':esc(activities[activity][1]))+
 '<section class="panel"><h2>Choisis ton niveau</h2><div class="grid">'+levels.map((label,i)=>action((i+1)+' · '+label,'level',level===i+1?'dark':'','data-value="'+(i+1)+'" aria-pressed="'+(level===i+1)+'" '+(mode==='parcours'&&i+1>current.level?'disabled':''))).join('')+'</div>'+
 (mode==='ultime'?'<p><label>Activité <select id="ultimate-activity">'+options(Object.fromEntries(Object.entries(activities).map(([k,v])=>[k,v[0]])))+'</select></label></p>':'')+
 (mode==='libre'?'<h2>Fonctions et compétences à travailler</h2><div class="row">'+skills.map(k=>'<label><input type="checkbox" data-filter="'+k+'" '+(filter.includes(k)?'checked':'')+'> '+esc(name(k))+'</label>').join('')+'</div><p>Sans sélection, la série pioche dans toutes les compétences disponibles.</p>':mode==='parcours'?'<p>'+levelFocus[level-1].map(k=>chip(name(k),k)).join(' ')+'</p>':'')+
 (mode!=='parcours'&&!visible.length?'<p class="feedback neutral">Cette activité commence au niveau 2. Choisis un autre niveau.</p>':'')+
 '<p>'+action('C’est parti !','begin','primary',mode!=='parcours'&&!visible.length?'disabled':'')+'</p></section>'+nav();
}
function marked(p,g){
 if(!g)return esc(p.text);
 return esc(p.text.slice(0,g.start))+'<strong>'+esc(surface(p,g))+'</strong>'+esc(p.text.slice(g.end));
}
function diagram(p){
 return p.groups.filter(g=>g.parent===null).map(g=>'<div class="card">'+esc(surface(p,g))+' '+chip(name(g.role),g.role)+
 p.groups.filter(x=>x.parent===g.id).map(x=>'<div class="nested">'+esc(surface(p,x))+' '+chip(name(x.role),x.role)+'</div>').join('')+'</div>').join('');
}
function exercise(){
 const r=run(), t=r.tasks[r.index], q=t.steps[r.step], d=r.draft, hidden=silent(r), last=d.done?r.results.at(-1):null;
 const p=lookup[q.p], selection=Array.isArray(d.answer)?d.answer:[];
 const state=last?(last.status==='fail'?'warn':'good'):'';
 const shownOptions=q.options?.map(item=>[...item])??[];
 if(q.kind==='order'&&shownOptions.length>1){
  const offset=(q.id.length+r.index)%shownOptions.length;
  shownOptions.push(...shownOptions.splice(0,offset));
  if(shownOptions.every(([id],i)=>id===q.answer[i]))shownOptions.reverse();
 }
 if(q.kind==='single'&&[...shownOptions].length>2){
  const offset=(q.id.length+r.index)%shownOptions.length;
  shownOptions.push(...shownOptions.splice(0,offset));
 }
 const group=p?.groups[q.group];
 let body='';
 if(r.compare){
  body='<h2>Compare les deux phrases</h2>'+t.compare.map(([id,gid])=>{
   const sentence=lookup[id],g=sentence.groups[gid];
   return '<p class="phrase">'+marked(sentence,g)+' '+chip(name(g.role),g.role)+'</p>';
  }).join('')+'<p>Le groupe reste le même, mais sa fonction change parce qu’il ne joue pas le même rôle dans les deux phrases.</p>'+action('Continuer','next','primary');
 }else{
  const isUltimateBuilder=r.mode==='ultime'&&t.activity==='batisseur';
  body='<p class="prompt">'+esc(isUltimateBuilder?ultimateBuilderPrompt(q):q.prompt)+'</p>';
  if(p||q.quote)body+='<p class="phrase">'+(p?marked(p,group):esc(q.quote))+'</p>';
  if(q.structure)body+='<p class="structure">'+esc(q.structure)+'</p>';
  if(q.kind==='manual')body+='<p>Vérifie les groupes demandés, leur ordre, le sens et l’accord du verbe. Fais relire ta phrase par ton enseignant. Cette production ne compte pas dans le score.</p>';
  if(q.kind==='order')body+='<div class="row assembly" aria-label="Ta construction">'+(selection.length?selection.map((id,i)=>'<span class="assembled">'+action(esc(q.options.find(item=>item[0]===id)?.[1]),'remove','', 'data-value="'+i+'" '+(d.done?'disabled':'aria-label="Retirer '+esc(q.options.find(item=>item[0]===id)?.[1])+'"'))+
   (!d.done&&i>0?action('←','move-back','quiet','data-value="'+i+'" aria-label="Avancer '+esc(q.options.find(item=>item[0]===id)?.[1])+'"'):'')+'</span>').join(''):'<span>Ta phrase se construit ici.</span>')+'</div>';
  if(q.kind==='write'||q.kind==='manual'){
   if(q.options){
    const clues=isUltimateBuilder?ultimateBuilderClues(q):{cards:q.options.slice().reverse()};
    if(clues.cards)body+='<div class="row">'+clues.cards.map(([,word])=>'<span class="card">'+esc(word)+'</span>').join('')+'</div>';
    else body+='<dl class="builder-clues"><dt>Sujet</dt><dd>'+esc(clues.subject)+'</dd><dt>Verbe à l’infinitif</dt><dd>'+esc(clues.infinitive)+'</dd></dl>';
   }
   body+='<label>Ta réponse<textarea class="answer-input" rows="2" '+(d.done?'readonly':'')+'>'+esc(d.answer)+'</textarea></label>';
  }else{
   body+='<div class="row tokens">'+shownOptions.map(([id,label],i)=>{
    const active=selection.includes(id)||d.answer===id;
    const correct=(Array.isArray(q.answer)?q.answer.includes(id):id===q.answer);
    const color=hidden?'':d.done&&correct?'good':active&&d.attempts?'warn':'';
    return action(esc(label),q.kind==='single'?'one':'token',color,'data-value="'+i+'" aria-pressed="'+(active&&!hidden)+'" '+(d.done||(active&&q.kind==='order')?'disabled':''));
   }).join('')+'</div>';
   if(q.preview==='remove'&&selection.length)body+='<p class="phrase" aria-live="polite">'+esc(cap(q.options.filter(([id])=>!selection.includes(id)).map(([,label])=>label).join(' '))+'.')+'</p>';
  }
  if(!d.done&&q.kind!=='single')body+='<div class="row">'+(['order','words','blocks'].includes(q.kind)?action('Annuler le dernier','undo','quiet')+action('Tout effacer','clear','quiet'):'')+action('Valider','validate','primary')+'</div>';
  if(!hidden&&!d.done&&q.kind!=='manual'){
   body+='<p class="crumb">'+(2-d.attempts)+' '+(d.attempts===1?'tentative disponible':'tentatives disponibles')+'</p>';
   if(d.attempts)body+='<div role="status" class="feedback warn"><b>À revoir</b><p>'+esc(q.hint)+'</p></div>';
   body+='<details '+(d.helpOpen?'open':'')+' id="help"><summary>Explique-moi</summary><p>'+esc(q.hint)+'</p><p>'+esc(functions[q.skill]?.[3]??'Commence par repérer le sujet et le verbe dans ta construction.')+'</p></details>';
  }
  if(d.done){
   body+='<div role="status" class="feedback '+(hidden||last?.status==='manual'?'neutral':state)+'">'+
     (hidden?'Réponse enregistrée.':last?.status==='manual'?'Production enregistrée pour la relecture.':(state==='good'?'✓ Bien joué !':'À retravailler')+'<p>'+esc(q.explanation)+'</p><p><b>Réponse possible</b> · '+esc(correction(q))+'</p>')+'</div>'+
     (!hidden&&t.activity==='analyseur'&&r.step===t.steps.length-1&&p?'<div class="grid">'+diagram(p)+'</div>':'')+
     action(r.index===r.tasks.length-1&&r.step===t.steps.length-1&&!t.compare?'Voir mon bilan':'Continuer','next','primary');
  }
 }
 app.questionOptions=shownOptions;
 const modeLabel={libre:titleFor(t.activity),parcours:'Parcours progressif',ultime:'Mode ultime',diagnostic:'Diagnostic',review:r.index===0?'Je m’entraîne':'Je vérifie'}[r.mode];
 return '<nav class="row">'+action('Enregistrer et quitter','leave','quiet')+'</nav>'+header(esc(modeLabel),'',true)+
 '<p class="crumb">Question '+(r.index+1)+' sur '+r.tasks.length+(t.steps.length>1?' · Étape '+(r.step+1)+' sur '+t.steps.length:'')+'</p>'+
 '<div class="bar" aria-hidden="true">'+r.tasks.map((_,i)=>'<span class="'+(i<r.index?'done':i===r.index?'current':'')+'"></span>').join('')+'</div><section class="panel">'+body+'</section>';
}

function balance(){
 const r=run(), count=status=>r.results.filter(x=>x.status===status).length;
 const scored=r.results.length-count('manual');
 const score=count('auto');
 const failed=r.results.filter(x=>x.status==='fail');
 const builderTasks=r.mode==='ultime'&&r.activity==='batisseur'?new Map(r.tasks.flatMap(t=>t.steps.map(q=>[q.id,q]))):null;
 const failedCard=x=>{
  const q=builderTasks?.get(x.id);
  const reference=!builderTasks&&lookup[x.p]?'<p>'+esc(lookup[x.p].text)+'</p>':'';
  const feedback=builderTasks?(q?ultimateBuilderFeedback(q,x.answer):''):x.explanation;
  return '<article class="card"><h3>'+esc(name(x.skill))+'</h3>'+reference+
   '<p>'+esc(q?ultimateBuilderPrompt(q):x.prompt)+'</p><p class="feedback warn">Ta réponse · '+esc(x.answer)+
   '</p><p class="feedback good">'+(builderTasks?'Réponse attendue':'Réponse possible')+' · '+esc(x.expected)+'</p>'+
   (feedback?'<p>'+esc(feedback)+'</p>':'')+'</article>';
 };
 let diagnostic='';
 if(r.mode==='diagnostic'){
  const results=Object.keys(functions).map(k=>{
   const group=r.results.filter(x=>x.skill===k);
   const good=group.filter(x=>x.status==='auto').length;
   return '<dt>'+esc(name(k))+'</dt><dd>'+(!group.length?'Pas encore évalué':good+'/'+group.length+' · '+(group.length<2?'À confirmer':good===group.length?'Bien repéré dans ce diagnostic':'À travailler'))+'</dd>';
  }).join('');
  const suggested=failed.length?Math.min(...failed.map(x=>levelFocus.findIndex(row=>row.includes(x.skill))+1).filter(n=>n>0)):6;
  diagnostic='<h2>Point de départ conseillé</h2><p>Niveau '+(Number.isFinite(suggested)?suggested:1)+' · Ce bilan sert à orienter l’entraînement.</p><dl>'+results+'</dl>';
 }
 return header(r.mode==='ultime'?'Épreuve terminée !':r.mode==='review'?(r.results.at(-1)?.status==='auto'?'Revanche réussie !':'Encore un essai à préparer'):r.mode==='diagnostic'?'Ton diagnostic':'Session terminée !')+
 '<section class="panel"><h2>Réussites autonomes</h2><p class="score">'+score+' / '+scored+'</p><dl>'+
 Object.entries(stats).map(([k,v])=>'<dt>'+v+'</dt><dd>'+count(k)+'</dd>').join('')+'</dl>'+
 (r.mode==='parcours'?'<p>'+((score/scored)>=.8?'Niveau validé.':'Tu peux refaire ce niveau.')+'</p>':'')+diagnostic+'</section>'+
 '<section class="panel"><h2>Ce que tu as réussi</h2>'+r.results.filter(x=>['auto','retry','help'].includes(x.status)).map(r=>'<p>✓ '+esc(r.answer)+' · '+esc(name(r.skill))+'</p>').join('')+
 '<h2>À retravailler</h2>'+(failed.length?failed.map(failedCard).join(''):'<p>Aucune tâche non réussie dans cette série.</p>')+
 (count('manual')?'<h2>Productions à relire</h2>'+r.results.filter(x=>x.status==='manual').map(x=>'<p>'+esc(x.answer)+'</p>').join(''):'')+'</section>'+
 '<div class="row">'+(r.mode==='parcours'&&current.level>r.level?action('Niveau suivant','parcours','primary'):'')+action('Ma revanche','review','teal',availableReview()?'':'disabled')+action('Mes progrès','progress')+'</div>'+nav();
}
function memo(){
 return header('Aide-mémoire')+'<div class="grid">'+Object.entries(functions).map(([k,[label,def,hint,ex]])=>
 '<article class="card"><h2>'+chip(label,k)+'</h2><p>'+esc(def)+'</p><p>'+esc(ex)+'</p><p>'+esc(hint)+'</p></article>').join('')+'</div>'+
 '<section class="panel"><h2>Croise tes indices</h2><p>Le déplacement, la suppression, le remplacement et l’accord donnent des indices. Un complément de verbe peut parfois être supprimé. Un groupe avec une préposition peut être un CVI, un CP ou un complément du nom.</p><p>Le verbe conjugué peut comporter plusieurs mots. Le groupe verbal contient le verbe et, selon la construction, les compléments du verbe ou l’attribut. Le sujet peut suivre le verbe.</p></section>'+nav();
}
function progress(){
 const rows=current.records;
 const group=(by,heading)=>'<h2>'+heading+'</h2><dl>'+Object.entries(rows.reduce((a,r)=>{
  const k=by(r); if(!k)return a;
  const o=a[k]??={auto:0,retry:0,help:0,fail:0,manual:0};o[r.status]++;return a;
 },{})).map(([label,o])=>'<dt>'+esc(label)+'</dt><dd>'+o.auto+' / '+o.retry+' / '+o.help+' / '+o.fail+(o.manual?' · '+o.manual+' à relire':'')+'</dd>').join('')+'</dl>';
 return header('Mes progrès')+'<section class="panel"><p>Autonomes / deuxième essai / avec aide / non réussies</p>'+
 (rows.length?group(r=>name(r.skill),'Fonctions et compétences')+group(r=>titleFor(r.activity),'Activités')+group(r=>'Niveau '+r.level,'Niveaux')+group(r=>r.move&&name(r.move),'Manipulations'):'<p>Termine des questions pour voir tes résultats.</p>')+
 '<h2>Difficultés enregistrées</h2>'+pending().map(x=>'<p>'+esc(difficultyLabel(x))+'</p>').join('')+'</section>'+nav();
}
function review(){
 const canPractice=chosenReview&&reviewPool(chosenReview).filter(t=>t.steps.every(q=>q.id!==chosenReview.q)).length>=2;
 return header(chosenReview?'Je comprends':'Ma revanche')+
 (chosenReview?'<section class="panel"><h2>'+esc(difficultyLabel(chosenReview))+'</h2><p>'+esc(chosenReview.prompt)+'</p><p>Ta réponse · '+esc(chosenReview.given)+'</p><p>'+esc(chosenReview.explanation)+'</p><p>'+esc(functions[chosenReview.skill]?.[3]??'Repère le rôle de chaque groupe avant de réorganiser ta phrase.')+'</p>'+
 (canPractice?action('Je m’entraîne','review-begin','primary'):'<p>Cette difficulté reste enregistrée. Deux nouveaux exemples sont nécessaires pour la vérifier.</p>')+'</section>':'<div class="grid">'+pending().map(d=>action(esc(difficultyLabel(d)),'review-pick','','data-value="'+esc(d.key)+'"')).join('')+'</div>')+nav();
}
function render(focus=false){
 if(locked()&&!['menu','game','profiles'].includes(view))view='menu';
 const pages={menu,profiles,setup,game:exercise,balance,memo,progress,review};
 app.innerHTML=(message?'<p class="feedback neutral" role="status">'+esc(message)+'</p>':'')+pages[view]();
 if(view==='setup'&&app.querySelector('#ultimate-activity'))app.querySelector('#ultimate-activity').value=activity;
 if(focus)document.querySelector('#screen')?.focus();
}
function needProfile(){
 if(current)return true;
 message='Crée un profil pour enregistrer ta progression.';
 go('profiles');
 return false;
}
function begin(series,runMode=mode,extra={}){
 if(!series.length)return;
 if(run()&&!run().complete&&!confirm('Commencer une nouvelle série et abandonner la partie enregistrée ?'))return;
 current.run=createRun(runMode,activity,level,series,extra);
 save();go('game');
}
function exportProfiles(profiles){
 const link=document.createElement('a');
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup(profiles),null,2)],{type:'application/json'}));
 link.href=url;link.download='scool-maitres-de-la-phrase.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const activate=id=>{data.active=id;current=data.profiles.find(x=>x.id===id);save();};
app.addEventListener('submit',e=>{
 if(e.target.id!=='new-profile')return;
 e.preventDefault();
 const value=new FormData(e.target).get('name').trim();
 if(!value)return;
 const p=profile(value);data.profiles.push(p);activate(p.id);message='';
 go(requested===activity&&requested?'setup':'menu');
});
app.addEventListener('input',e=>{
 if(view==='game'&&e.target.matches('textarea')){run().draft.answer=e.target.value;save();}
});
app.addEventListener('change',async e=>{
 if(e.target.dataset.filter){
  filter=[...app.querySelectorAll('[data-filter]:checked')].map(el=>el.dataset.filter);render();document.querySelector('[data-filter="'+e.target.dataset.filter+'"]')?.focus();
 }
 if(e.target.id==='ultimate-activity'){activity=e.target.value;filter=[];render();document.querySelector('#ultimate-activity')?.focus();}
 if(e.target.id==='import'&&e.target.files[0]){
  try{const n=merge(data,JSON.parse(await e.target.files[0].text()));if(!current)activate(data.profiles[0].id);message=n+' profil(s) importé(s).';save();}
  catch(error){message=error.message;}
  render();
 }
});
app.addEventListener('toggle',e=>{
 if(view==='game'&&e.target.id==='help'){
  run().draft.helpOpen=e.target.open;
  if(e.target.open)run().draft.help=true;
  save();
 }
},true);
app.addEventListener('click',e=>{
 const link=e.target.closest('[data-start]');
 if(link){e.preventDefault();activity=link.dataset.start;mode='libre';filter=[];level=activity==='cameleon'?2:1;if(needProfile())go('setup');return;}
 const button=e.target.closest('[data-action]');
 if(!button)return;
 const id=button.dataset.action,value=button.dataset.value;
 const r=run();
 const q=r?.tasks[r.index]?.steps[r.step];
 const d=r?.draft;
 message='';
 switch(id){
 case 'menu':case 'leave':go('menu');break;
 case 'profiles':go('profiles');break;
 case 'profile':activate(value);go('menu');break;
 case 'delete':if(confirm('Supprimer définitivement le profil « '+current.name+' » ?')){data.profiles=data.profiles.filter(p=>p!==current);activate(data.profiles[0]?.id??null);render();}break;
 case 'export':exportProfiles([current]);break;
 case 'export-all':exportProfiles(data.profiles);break;
 case 'resume':go('game');break;
 case 'abandon':if(confirm('Abandonner la partie enregistrée ? Les résultats déjà enregistrés sont conservés.')){current.run=null;save();go('menu');}break;
 case 'memo':go('memo');break;
 case 'progress':if(needProfile())go('progress');break;
 case 'parcours':case 'ultime':if(needProfile()){mode=id;level=id==='parcours'?current.level:Math.max(activity==='cameleon'?2:1,level);filter=[];go('setup');}break;
 case 'diagnostic':if(needProfile())begin(createSeries({mode:'diagnostic'}),'diagnostic');break;
 case 'level':level=Number(value);filter=[];render();app.querySelector('[data-action=level][data-value="'+value+'"]')?.focus();break;
 case 'begin':begin(createSeries({mode,activity,level,filter}));break;
 case 'review':chosenReview=null;go('review');break;
 case 'review-pick':chosenReview=current.pending[value];go('review');break;
 case 'review-begin':{
  const pool=shuffle(reviewPool(chosenReview)).filter(t=>t.steps.every(q=>q.id!==chosenReview.q));
  if(pool.length<2){message='Deux nouveaux exemples vérifiés sont nécessaires pour cette difficulté.';render();break;}
  const guided=pool[0], verify=pool.find(t=>t.id!==guided.id&&t.steps[0].p!==guided.steps[0].p)||pool[1];
  begin([guided,verify],'review',{reviewKey:chosenReview.key});break;
 }
 case 'one':
  if(!d.done){d.answer=app.questionOptions[Number(value)][0];submit(current,r,q);save();render();app.querySelector('[data-action=next], [data-action=one]:not([disabled])')?.focus();}
  break;
 case 'token':case 'remove':case 'undo':case 'clear':case 'move-back':
  if(!d.done){
   const selected=Array.isArray(d.answer)?[...d.answer]:[];
   if(id==='token'){const token=app.questionOptions[Number(value)][0];const at=selected.indexOf(token);if(at>=0)selected.splice(at,1);else selected.push(token);}
   if(id==='remove')selected.splice(Number(value),1);
   if(id==='undo')selected.pop();
   if(id==='move-back'){const at=Number(value);[selected[at-1],selected[at]]=[selected[at],selected[at-1]];}
   d.answer=id==='clear'?[]:selected;save();render();
   (app.querySelector('[data-action="'+id+'"][data-value="'+value+'"]:not([disabled])')||app.querySelector('[data-action=validate]'))?.focus();
  }break;
 case 'validate':
  if(!submit(current,r,q))message=d.attempts?'Modifie ta réponse avant de valider.':'Choisis ou écris ta réponse avant de valider.';
  save();render();app.querySelector('[data-action=next], textarea, [data-action=validate]')?.focus();break;
 case 'next':
  advance(current,r);save();go(r.complete?'balance':'game');break;
 }
});
if(view==='setup'&&!current)view='profiles';
if(activity==='cameleon')level=2;
render();
