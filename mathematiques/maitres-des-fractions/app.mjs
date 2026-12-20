import {activities,series,remediation,expected,explain,divisors,isIrreducible,reasons} from './engine.mjs';
import {levels,skills,hints,visuals,conversions} from './corpus.mjs';
import {operationNames} from './generator.mjs';
import {compare,fraction,parse,simplify} from './rationnels.mjs';
import {figure,band,productGrid} from './figures.mjs';
import {math as mathText} from './interface.mjs';
import {notes} from './memo.mjs';
import {profile,read,write,backup,merge} from './storage.mjs';
import {stats,createRun,currentTask,silent,submit,advance} from './session.mjs';

const app=document.querySelector('#app');
const escape=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const math=text=>mathText(text,escape);
const data=read(localStorage);
let user=data.profiles.find(p=>p.id===data.active);
const requested=new URLSearchParams(location.search).get('activite');
let activity=Object.hasOwn(activities,requested)?requested:'oeil', level=1, size=5, mode='libre', filters={};
let page=requested===activity&&user?'setup':'menu',notice='',reviewKey='',afterProfile=requested===activity?'setup':'menu';
const run=()=>user?.run;
const locked=()=>run()?.mode==='ultime'&&!run().complete;
const issues=()=>Object.entries(user?.pending??{});
const btn=(label,id,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-action="'+id+'" '+attrs+'>'+escape(label)+'</button>';
const val=value=>'data-value="'+escape(value)+'"';
const hero=(title,detail='',compact=false)=>'<header class="hero '+(compact?'compact':'')+'"><b>LES MAÎTRES DES FRACTIONS</b><h1 tabindex="-1" id="screen">'+escape(title)+'</h1>'+(detail?'<p>'+escape(detail)+'</p>':'')+'</header>';
const nav=()=>'<nav class="row" aria-label="Navigation">'+btn('Retour aux activités','menu')+'<a class="button quiet" href="../../">Retour au menu S-Cool</a></nav>';
const title=id=>activities[id]?.[0]??'Parcours progressif';
const skillName=id=>skills[id]??reasons[id]??'Fractions';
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
 return hero('Les maîtres des fractions','Une fraction, mille façons de la comprendre !')+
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
const activeOperations=()=>filters.operations??(activity==='addition'?['+','−']:activity==='multiplier'?['×']:['÷']);
const defaultLevel=id=>({amplifier:3,irreductible:1,comparer:2,cameleon:1,addition:1,multiplier:1,diviser:1}[id]??1);
function useActivity(id){
 activity=id;
 const config=user?.recent?.[id];
 level=config?.level??defaultLevel(id);size=config?.size??5;filters=config?.filters??{};
}
function setup(){
 const choose=(id,label,items,value)=>'<label>'+label+' <select data-config="'+id+'">'+selects(items,value)+'</select></label>';
 const visual=['oeil','peintre'].includes(activity),operators=['addition','multiplier','diviser'].includes(activity);
 const common=visual||operators||['comparer','cameleon'].includes(activity);
 const operative=mode==='libre'&&operators?'<fieldset><legend>Opérations</legend><div class="row">'+
 Object.entries(operationNames).map(([k,v])=>'<label><input type="checkbox" data-operation="'+k+'" '+(activeOperations().includes(k)?'checked':'')+'> '+v+'</label>').join('')+'</div></fieldset>':'';
 return hero(mode==='libre'?title(activity):labels[mode],mode==='parcours'?'80 % de réussites autonomes valident un niveau.':mode==='ultime'?'Une tentative. Toutes les corrections au bilan.':activities[activity][1])+
 '<section class="panel"><h2>Choisis ton niveau</h2><div class="grid">'+levels.map((s,i)=>btn((i+1)+' · '+s,'level',level===i+1?'dark':'',val(i+1)+' aria-pressed="'+(level===i+1)+'" '+(mode==='parcours'&&i+1>user.level?'disabled':''))).join('')+'</div>'+
 (mode==='parcours'?'':'<div class="row">'+choose('activity','Activité',Object.fromEntries(Object.entries(activities).map(([k,v])=>[k,v[0]])),activity)+choose('size','Questions',{5:'5',10:'10',15:'15',20:'20'},size)+'</div>')+
 (mode==='libre'?'<div class="row">'+(visual?choose('type','Représentation',{'':'Toutes',...visuals},filters.type??''):'')+
 (activity==='cameleon'?choose('conversion','Conversions',{'':'Toutes',...conversions},filters.conversion??''):'')+
 (operators?choose('denoms','Dénominateurs',{'':'Selon le niveau',memes:'Identiques',multiples:'Multiples',distincts:'Différents'},filters.denoms??''):'')+
 (common?choose('range','Fractions',{'':'Selon le niveau',moins:'Inférieures à 1',plus:'Supérieures à 1'},filters.range??''):'')+
 (level>=7&&(operators||activity==='comparer'||activity==='peintre')?choose('negative','Fractions négatives',{'':'Sans',oui:'Avec'},filters.negative??''):'')+
 choose('help','Accompagnement',{'':'Selon le niveau',autonome:'Production autonome'},filters.help??'')+'</div>'+operative:'')+
 (mode==='libre'&&['amplifier','addition','multiplier','diviser'].includes(activity)?'<p>'+btn('Découvrir avec un dessin','discover','quiet')+'</p>':'')+
 btn('C’est parti !','begin','primary',operators&&mode==='libre'&&!activeOperations().length?'disabled':'')+'</section>'+nav();
}
function discovery(){
 let content;
 if(activity==='amplifier')content='<p class="math">'+math('2/3 = '+2*factor+'/'+3*factor)+'</p><label>Facteur <select data-config="factor">'+selects({2:'2',3:'3',4:'4',5:'5'},factor)+'</select></label>'+
  '<div class="formula-bands">'+band(2,3)+band(2*factor,3*factor)+'</div><p>Les deux bandes ont la même longueur colorée. Chaque tiers a été découpé en '+factor+' parts.</p>';
 else if(activity==='addition')content='<p class="math">'+math('1/2 + 1/3 = 3/6 + 2/6 = 5/6')+'</p><div class="formula-bands">'+band(3,6)+band(2,6)+band(5,6)+'</div><p>Les parts ont la même taille une fois découpées en sixièmes.</p>';
 else if(activity==='multiplier')content='<p class="math">'+math('2/3 × 3/4 = 6/12 = 1/2')+'</p>'+productGrid()+'<p>Deux lignes sur trois et trois colonnes sur quatre se croisent sur six cases.</p>';
 else content='<p class="math">'+math('3/4 ÷ 1/4 = 3')+'</p>'+band(3,4)+'<p>Il y a trois quarts dans trois quarts. Diviser par zéro est impossible.</p>';
 return hero('Découverte',title(activity))+'<section class="panel">'+content+'</section>'+btn('Revenir aux réglages','setup')+nav();
}
function numeric(d,id,value,label,readonly=false,inputMode='decimal'){
 return '<label>'+escape(label)+' <input '+(readonly?'readonly':'')+' data-field="'+escape(id)+'" inputmode="'+inputMode+'" maxlength="92" autocomplete="off" spellcheck="false" value="'+escape(value)+'"></label>';
}
function drawExercise(q,d,quiet){
 if(q.kind==='paint'){
  const cut=d.answer.cut,auto=q.cut??[];
  return (auto.length?'<div class="row">'+auto.map(n=>btn(n+' parts par unité','cut','',val(n)+' aria-pressed="'+(cut===n)+'" '+(d.done?'disabled':''))).join('')+'</div>':'')+
   (cut?figure({...q.fig,d:cut},{paint:d.answer.picked,interactive:!d.done}):'<p>Choisis le nombre de parts.</p>')+
   (!quiet&&cut?'<p>'+d.answer.picked.length+' part(s) colorée(s).</p>':'');
 }
 if(q.kind==='plot')return figure(q.fig,{point:d.answer,interactive:!d.done});
 if(q.fig)return figure(q.fig);
 return '';
}
function answerControls(q,d,quiet){
 const disabled=d.done?'disabled':'';
 if(['choice','multi','order'].includes(q.kind)){
  const selected=Array.isArray(d.answer)?d.answer:[];
  return '<div class="row tokens">'+q.choices.map((word,i)=>{
   const active=q.kind==='choice'?d.answer===word:selected.includes(word);
   const prefix=q.kind==='order'&&active?(selected.indexOf(word)+1)+'. ':'';
   return '<button type="button" data-action="'+(q.kind==='choice'?'one':'select')+'" '+val(i)+' aria-pressed="'+active+'" '+disabled+'>'+escape(prefix)+math(word)+'</button>';
  }).join('')+'</div>'+
  (q.kind==='order'&&selected.length?'<ol class="ordered">'+selected.map((word,i)=>'<li>'+math(word)+' '+btn('Avancer','up','quiet',val(i)+' '+(i===0||d.done?'disabled':''))+' '+btn('Reculer','down','quiet',val(i)+' '+(i===selected.length-1||d.done?'disabled':''))+'</li>').join('')+'</ol>':'');
 }
 if(q.kind==='stack')return '<div class="stack-input">'+numeric(d,0,d.answer[0],'Numérateur',d.done,'numeric')+numeric(d,1,d.answer[1],'Dénominateur',d.done,'numeric')+'</div>';
 if(['stages','convert'].includes(q.kind))return '<div class="grid fields">'+(q.steps??q.fields.map(f=>f.label)).map((label,i)=>numeric(d,i,d.answer[i],label+(d.locked[i]?' ✓':''),d.done||d.locked[i])).join('')+'</div>';
 if(q.kind==='simplify'){
  const current=d.answer.current,hasReduced=isIrreducible(current);
  const options=divisors(current);
  return '<p class="math history">'+math([q.original,...d.answer.history.map(x=>x.value)].map(fraction).join(' → '))+'</p>'+
   (!d.done&&!hasReduced?'<p>Choisis un diviseur commun.</p><div class="row tokens">'+options.map(x=>btn(x,'divisor','',val(x)+' aria-pressed="'+(d.factor===x)+'"')).join('')+'</div>':'')+
   (!d.done&&q.semi&&d.factor?'<div class="stack-input">'+numeric(d,'simplen',d.quotients?.[0],'Nouveau numérateur',false,'numeric')+
    numeric(d,'simpled',d.quotients?.[1],'Nouveau dénominateur',false,'numeric')+'</div>'+btn('Appliquer','apply-factor','primary'):'')+
   (hasReduced?'<p>Vérifie la fraction finale, puis valide.</p>':'');
 }
 if(q.kind==='text')return numeric(d,'answer',typeof d.answer==='string'?d.answer:'','Ta réponse'+(q.unit?' ('+q.unit+')':''),d.done,q.form==='integer'?'numeric':'text');
 return '';
}
function modelBands(q){return q.bands?.every(([n,den])=>Number.isInteger(n)&&Number.isInteger(den)&&n>=0&&den>0&&den<=36&&n<=den*3)?
 '<div class="formula-bands">'+q.bands.map(([n,d])=>band(n,d)).join('')+'</div>':'';}
function exercise(){
 const r=run(),q=currentTask(r),d=r.draft,quiet=silent(r),result=d.result;
 const section=r.mode==='review'?(r.index<2?'Je m’entraîne':'Je vérifie'):r.mode==='libre'?title(q.activity):labels[r.mode];
 const help=hints[q.skill],fallback=q.math&&notes[0][3].includes(q.math)?notes[3]:notes[0];
 const example=notes.find(n=>n[0]===q.skill&&(!q.math||!n[3].includes(q.math)))??fallback;
 const feedback=d.done?'<div class="feedback '+(quiet?'neutral':result.ok?'good':'warn')+'" role="status">'+
 (quiet?'Réponse enregistrée.':'<strong>'+(result.ok?'✓ Bien joué !':'À retravailler')+'</strong><p>'+math(expected(q))+'</p><p>'+math(explain(q,result))+'</p>'+modelBands(q))+'</div>'+
 btn(r.index===r.tasks.length-1?'Voir mon bilan':'Continuer','next','primary'):
 !quiet&&d.attempts?note(result?.message||help||'Relis la consigne.','warn'):'';
 const reset=['multi','order','paint','plot','simplify'].includes(q.kind);
 const canValidate=q.kind!=='simplify'||isIrreducible(d.answer.current);
 return '<div class="row">'+btn('Enregistrer et quitter','leave','quiet')+'</div>'+hero(section,'',true)+
 '<p class="crumb">Question '+(r.index+1)+' sur '+r.tasks.length+'</p><div class="bar" aria-hidden="true">'+r.tasks.map((_,i)=>'<span class="'+(i<r.index?'done':i===r.index?'current':'')+'"></span>').join('')+'</div>'+
 '<section class="panel"><p class="prompt">'+escape(q.prompt)+'</p>'+(q.story?'<p class="story">'+math(q.story)+'</p>':'')+
 (q.math&&q.kind!=='simplify'?'<p class="math">'+math(q.math)+'</p>':'')+drawExercise(q,d,quiet)+answerControls(q,d,quiet)+
 (!d.done?'<div class="row">'+(reset?btn('Annuler','undo','quiet')+btn('Effacer','clear','quiet'):'')+
 (q.kind!=='choice'&&canValidate?btn('Valider','validate','primary'):'')+(r.mode==='diagnostic'?btn('Je ne sais pas','unknown','quiet'):'')+'</div>':'')+
 (!d.done&&!quiet?'<p class="crumb">'+(2-d.attempts)+' '+(d.attempts?'tentative disponible':'tentatives disponibles')+'</p>':'')+feedback+
 (!d.done&&!quiet?'<details id="help" '+(d.helpOpen?'open':'')+'><summary>Explique-moi</summary><p>'+escape(help??'Relis chaque terme et l’opération.')+'</p>'+
 '<p>'+math(example[3])+'</p>'+modelBands(q)+'</details>':'')+'</section>';
}
function balance(){
 const r=run(),count=k=>r.results.filter(x=>x.status===k).length,score=count('auto');
 const properties=[...new Set(r.results.map(x=>x.skill))];
 const bySkill=properties.map(k=>{const a=r.results.filter(x=>x.skill===k);return '<dt>'+escape(skillName(k))+'</dt><dd>'+a.filter(x=>x.status==='auto').length+' / '+a.length+'</dd>';}).join('');
 const suggested=r.results.some(x=>['lecture','production','construction','termes'].includes(x.skill)&&x.status!=='auto')?1:
 r.results.some(x=>['equivalence','amplification','irreductible','simplification'].includes(x.skill)&&x.status!=='auto')?3:
 r.results.some(x=>['decimaux','pourcentages'].includes(x.skill)&&x.status!=='auto')?5:6;
 return hero(r.mode==='ultime'?'Épreuve terminée !':r.mode==='diagnostic'?'Ton diagnostic':'Session terminée !')+
 '<section class="panel"><h2>Réussites autonomes</h2><p class="score">'+score+' / '+r.results.length+'</p><dl>'+Object.entries(stats).map(([k,v])=>'<dt>'+escape(v)+'</dt><dd>'+count(k)+'</dd>').join('')+'</dl>'+
 (r.mode==='parcours'?'<p>'+(score/r.results.length>=.8?'Niveau validé.':'Tu peux refaire ce niveau.')+'</p>':'')+
 (r.mode==='diagnostic'?'<p>Point de départ suggéré · niveau '+suggested+'. Ce bilan donne quelques repères pour l’entraînement.</p>':'')+'<dl>'+bySkill+'</dl></section>'+
 '<section class="panel"><h2>Retour sur tes réponses</h2>'+r.results.map(x=>'<article class="card"><h3>'+escape(skillName(x.skill))+'</h3><p>'+math(x.source)+'</p>'+
 '<p class="feedback '+(['fail','unknown'].includes(x.status)?'warn':'good')+'">Ta réponse · '+math(x.answer)+'</p><p>Réponse attendue · '+math(x.expected)+'</p>'+
 '<p>'+math(x.explanation)+'</p>'+modelBands(x)+'</article>').join('')+'</section>'+
 '<div class="row">'+btn('Mes progrès','progress')+btn('Ma revanche','review','teal',issues().length?'':'disabled')+'</div>'+nav();
}
const memo=()=>hero('Aide-mémoire')+
 '<section class="panel"><h2>Équivalences fondamentales</h2><table><thead><tr><th>Fraction</th><th>Décimal</th><th>Pourcentage</th></tr></thead><tbody>'+
 [['1/2','0,5','50 %'],['1/4','0,25','25 %'],['3/4','0,75','75 %'],['1/5','0,2','20 %'],['1/10','0,1','10 %'],['1/100','0,01','1 %']].map(row=>'<tr>'+row.map(item=>'<td>'+math(item)+'</td>').join('')+'</tr>').join('')+'</tbody></table></section>'+
 '<div class="grid">'+notes.map(([key,t,rule,example,method])=>'<article class="card"><h2>'+escape(t)+'</h2><p>'+escape(rule)+'</p><p class="math">'+math(example)+'</p>'+
 (key==='equivalence'?band(2,3)+band(8,12):key==='multiplication'?productGrid():'')+
 '<p>'+escape(method)+'</p></article>').join('')+'</div>'+nav();
const reviewLabel=k=>reasons[k]??skillName(k)+' · à revoir';
function review(){
 const problem=user.pending[reviewKey];
 if(!problem)return hero('Ma revanche')+'<div class="grid">'+issues().map(([k])=>btn(reviewLabel(k),'review-pick','',val(k))).join('')+'</div>'+nav();
 const examples=remediation(problem),example=notes.find(n=>n[0]===problem.skill)??notes.find(n=>n[0]==='equivalence');
 return hero('Je comprends')+'<section class="panel"><h2>'+escape(reviewLabel(reviewKey))+'</h2><p class="phrase">'+math(problem.source)+'</p><p>Ta réponse · '+math(problem.answer)+'</p><p>Réponse attendue · '+math(problem.expected)+'</p><p>'+math(problem.explanation)+'</p>'+
 (problem.fig?figure(problem.fig):modelBands(problem))+'<p>Autre exemple · '+math(example[3])+'</p>'+
 (examples.length>=5?btn('Je m’entraîne','review-begin','primary'):'<p>Cette difficulté reste enregistrée.</p>')+'</section>'+nav();
}
function progress(){
 const aggregate=(label,key)=>{
  const groups=user.records.reduce((out,r)=>{const k=key(r);if(!k||!Object.hasOwn(stats,r.status))return out;const tally=out[k]??={auto:0,retry:0,help:0,fail:0,unknown:0};tally[r.status]++;return out;},Object.create(null));
  return Object.keys(groups).length?'<h2>'+escape(label)+'</h2><dl>'+Object.entries(groups).map(([k,v])=>'<dt>'+escape(k)+'</dt><dd>'+Object.keys(stats).map(s=>v[s]).join(' / ')+'</dd>').join('')+'</dl>':'';
 };
 return hero('Mes progrès')+'<section class="panel"><p>Autonomes / deuxième essai / avec aide / à retravailler / je ne sais pas</p>'+
 aggregate('Compétences',r=>skillName(r.skill))+aggregate('Activités',r=>title(r.activity))+aggregate('Niveaux',r=>'Niveau '+r.level)+
 aggregate('Représentations',r=>visuals[r.representation])+aggregate('Conversions',r=>r.conversion?.split(' + ').map(k=>conversions[k]).filter(Boolean).join(' · '))+aggregate('Opérations',r=>operationNames[r.operation])+
 '<h2>Difficultés actuelles</h2>'+issues().map(([k,r])=>'<p>'+escape(reviewLabel(k))+' · '+r.times+'</p>').join('')+'</section>'+nav();
}
function render(focus=false){
 if(locked()&&!['game','menu','profiles'].includes(page))page='menu';
 const renderer={menu,profiles,setup,game:exercise,balance,memo,review,progress,discovery};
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
let factor=2;
function begin(tasks,newMode=mode,extra={}){
 if(!tasks.length)return;
 if(run()&&!run().complete&&!confirm('Abandonner la partie enregistrée et commencer cette série ?'))return;
 if(newMode==='libre'){user.recent??={};user.recent[activity]={level,size,filters};}
 user.run=createRun(newMode,activity,level,tasks,extra);save();go('game');
}
function download(profiles){
 const file=URL.createObjectURL(new Blob([JSON.stringify(backup(profiles),null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.href=file;link.download='scool-maitres-des-fractions.json';link.click();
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
 else if(id==='simplen'||id==='simpled'){d.quotients??=[];d.quotients[id==='simplen'?0:1]=e.target.value;}
 else d.answer[id]=e.target.value;
 save();
});
app.addEventListener('change',async e=>{
 const op=e.target.dataset.operation;
 if(op){filters.operations=e.target.checked?[...activeOperations(),op]:activeOperations().filter(x=>x!==op);render();return;}
 const k=e.target.dataset.config;
 if(k){
  if(k==='activity'){if(mode==='libre')useActivity(e.target.value);else activity=e.target.value;}
  else if(k==='factor')factor=Number(e.target.value);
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
  mode='libre';useActivity(link.dataset.start);
  if(requireProfile('setup'))go('setup');return;
 }
 const b=e.target.closest('[data-action]');
 if(!b)return;
 const {action:id,value}=b.dataset,r=run(),q=r&&currentTask(r),d=r?.draft;
 notice='';
 switch(id){
 case 'menu':case 'leave':go('menu');break;
 case 'setup':go('setup');break;
 case 'discover':go('discovery');break;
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
 case 'review-begin':{const tasks=remediation(user.pending[reviewKey]);if(tasks.length>=5)begin(tasks,'review',{reviewKey});break;}
 case 'paint':case 'plot':case 'cut':case 'select':case 'up':case 'down':case 'undo':case 'clear':
  if(!d.done){
   if(id==='undo'){if(d.history.length)d.answer=d.history.pop();}
   else{
    d.history.push(structuredClone(d.answer));
    const i=Number(value);
    if(id==='cut')d.answer={cut:i,picked:[]};
    if(id==='paint'){
     const a=d.answer.picked;
     d.answer={...d.answer,picked:a.includes(i)?a.filter(x=>x!==i):[...a,i]};
    }
    if(id==='plot')d.answer=i;
    if(id==='select'){
     const entry=q.choices[i];
     d.answer=d.answer.includes(entry)?d.answer.filter(x=>x!==entry):[...d.answer,entry];
    }
    if(id==='up'||id==='down'){const j=i+(id==='up'?-1:1);[d.answer[i],d.answer[j]]=[d.answer[j],d.answer[i]];}
    if(id==='clear')d.answer=q.kind==='paint'?{...d.answer,picked:[]}:q.kind==='simplify'?{current:q.original,history:[]}:q.kind==='plot'?null:[];
   }
   save();render();app.querySelector('[data-action="'+id+'"]'+(value===undefined?'':'[data-value="'+value+'"]'))?.focus();
  }break;
 case 'divisor':case 'apply-factor':{
  if(d.done)break;
  const k=id==='divisor'?Number(value):d.factor;
  if(!divisors(d.answer.current).includes(k))break;
  if(id==='divisor'&&q.semi){d.factor=k;d.quotients=[];save();render();app.querySelector('[data-field="simplen"]')?.focus();break;}
  const result=simplify(d.answer.current,k).map(Number);
  if(q.semi&&result.some((x,i)=>{const a=parse(d.quotients?.[i]);return a?.form!=='integer'||compare(a.value,[x,1])!==0;})){
   notice='Vérifie les deux quotients en divisant chacun des termes par le même diviseur.';render();break;
  }
  d.history.push(structuredClone(d.answer));d.answer={current:result,history:[...d.answer.history,{factor:k,value:result}]};
  d.factor=null;d.quotients=[];save();render();break;
 }
 case 'one':case 'validate':case 'unknown':
  if(id==='one')d.answer=q.choices[Number(value)];
  if(id==='unknown')d.answer={unknown:true};
  if(!submit(user,r))notice='Termine ta réponse avant de valider.';
  save();render();app.querySelector('[data-action="next"],[data-action="validate"],.tokens button:not(:disabled)')?.focus();break;
 case 'next':advance(user,r);save();go(r.complete?'balance':'game');break;
 }
});
app.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [role="button"]')){
  e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
 }
});
if(requested&&Object.hasOwn(activities,requested))useActivity(requested);
render();
