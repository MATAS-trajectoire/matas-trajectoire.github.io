import {activities,tables,operations,views,levels,foundations,middle,challenges,fact,family,strategies,strategy,expected,explanation,isWrittenProduction} from './maths.mjs';
import {generateSeries,progression,stageTables,diagnostic,memoryDeck,targeted,fromFact} from './generator.mjs';
import {statuses,stats,mastery,history,daily,reviewLabel,remedy,createRun,current,silent,submit,saveFirstLocks,advance,memoryFlip} from './progression.mjs';
import {profile,read,write,backup,merge} from './storage.mjs';

const app=document.querySelector('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const store=read(localStorage);
let user=store.profiles.find(p=>p.id===store.active);
const requested=new URLSearchParams(location.search).get('activite');
const validActivity=id=>Object.hasOwn(activities,id);
const modes={libre:'Entraînement libre',ultime:'Mode ultime',parcours:'Parcours progressif',diagnostic:'Diagnostic',review:'Ma revanche',daily:'Mon entraînement du jour',chrono:'Défi chrono',memory:'Le Memory des livrets',verify:'Je vérifie',grid:'Mon tableau des livrets'};
const defaultConfig=()=>({selected:[...tables],size:10,format:'ecrit',ops:['mul','div','hole'],level:4,pairs:6,memoryMode:'mul',help:true,order:'mélangé',focus:'générale'});
let activity=validActivity(requested)?requested:'mixte',mode='libre';
let config={...defaultConfig(),...user?.recent?.[activity]};
let page=validActivity(requested)&&user?'setup':'menu',afterProfile=validActivity(requested)?'setup':'menu',notice='',reviewKey='';
let board={table:7,a:7,b:8,view:'mul',variant:'ml',list:false,fill:false,mask:[],values:{},done:false};
let clockSince=null,clockInterval=null;
const run=()=>user?.run;
const locked=()=>['ultime','diagnostic','verify'].includes(run()?.mode)&&!run().complete;
const problems=()=>Object.entries(user?.pending??{});
const title=id=>activities[id]?.[0]??modes[id]??'Séries mixtes';
const val=v=>'data-value="'+esc(v)+'"';
const pressed=v=>'aria-pressed="'+Boolean(v)+'"';
const btn=(label,id,cls='',attrs='')=>'<button type="button" data-action="'+id+'" class="'+cls+'" '+attrs+'>'+esc(label)+'</button>';
const link=(label,url)=>'<a class="button quiet" href="'+url+'">'+esc(label)+'</a>';
const hero=(label,detail='',compact=false)=>'<header class="hero '+(compact?'compact':'')+'"><b>LE MAÎTRE DES LIVRETS</b><h1 id="screen" tabindex="-1">'+esc(label)+'</h1>'+(detail?'<p>'+esc(detail)+'</p>':'')+'</header>';
const nav=()=>'<nav class="row" aria-label="Navigation">'+btn('Retour aux activités','menu')+link('Retour au menu S-Cool','../../')+'</nav>';
const info=(message,cls='neutral')=>'<p class="feedback '+cls+'" role="status">'+esc(message)+'</p>';
const select=(id,label,choices,active)=>'<label>'+esc(label)+' <select data-config="'+id+'">'+Object.entries(choices).map(([v,label])=>'<option value="'+esc(v)+'" '+(String(active)===v?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';

function elapsed(){
 return (run()?.elapsed??0)+(clockSince===null?0:Math.max(0,performance.now()-clockSince));
}
const duration=ms=>{const s=Math.floor(ms/1000);return Math.floor(s/60)+' min '+s%60+' s';};
function syncClock(){
 const count=page==='game'&&run()?.mode==='chrono'&&!run().complete&&!document.hidden;
 if(!count&&clockSince!==null){
  if(run()?.mode==='chrono')run().elapsed=elapsed();
  clockSince=null;
 }
 if(count&&clockSince===null)clockSince=performance.now();
 if(count&&!clockInterval)clockInterval=setInterval(()=>{
  const field=app.querySelector('#chrono-time');if(field)field.textContent=duration(elapsed());
 },250);
 if(!count&&clockInterval){clearInterval(clockInterval);clockInterval=null;}
}
function save(){
 const r=run();
 if(r?.mode==='chrono'&&clockSince!==null){r.elapsed=elapsed();clockSince=performance.now();}
 try{write(localStorage,store);}catch{notice='Sauvegarde locale indisponible. Tu peux exporter ton profil.';}
}
function go(next){page=next;syncClock();render(true);}
document.addEventListener('visibilitychange',()=>{syncClock();save();});
window.addEventListener('pagehide',save);
function requireProfile(next='menu'){
 if(user)return true;
 afterProfile=next;notice='Crée un profil pour enregistrer ta progression.';go('profiles');return false;
}
function activate(id){store.active=id;user=store.profiles.find(p=>p.id===id);save();}
function useActivity(id){
 activity=id;config={...defaultConfig(),...user?.recent?.[id]};
 if(id==='duel')config.format='qcm';
 if(id==='calcul')config.format='ecrit';
 if(id==='detecteur'||id==='diviseur')config.format=user?.recent?.[id]?.format??'mixte';
}
function start(tasks,newMode=mode,extra={}){
 if(!tasks.length&&newMode!=='memory')return;
 if(run()&&!run().complete&&!confirm('Abandonner la série enregistrée pour en commencer une autre ?'))return;
 if(newMode==='libre'||newMode==='memory'){user.recent??={};user.recent[activity]=structuredClone(config);}
 user.run=createRun(newMode,activity,tasks,extra);notice='';save();go('game');
}
function menu(){
 const r=run();
 return hero('Le maître des livrets','Multiplie tes connaissances !')+
 '<div class="row">'+btn(user?'Profil · '+user.name:'Choisir ou créer un profil','profiles')+link('Retour au menu S-Cool','../../')+'</div>'+
 (r&&!r.complete?'<section class="panel"><h2>Série enregistrée</h2><p>'+esc(modes[r.mode]??title(r.activity))+' · '+(r.mode==='memory'?r.memory.found.length/2+' paires trouvées':'Question '+(r.index+1)+' sur '+r.tasks.length)+'</p>'+
 '<div class="row">'+btn('Reprendre','resume','primary')+btn('Abandonner la série','abandon','quiet')+'</div></section>':'')+
 (locked()?info('Reprends ou abandonne l’évaluation pour retrouver le tableau et les astuces.'):
 '<section class="panel"><h2>Ton espace</h2><p>Quelques minutes pour consolider tes livrets.</p><div class="row">'+
 btn('Mon entraînement du jour','daily','primary')+btn('Parcours progressif','parcours','primary')+btn('Entraînement libre','libre')+
 btn('Mon tableau des livrets','tableau')+btn('Mes astuces','astuces')+btn('Diagnostic','diagnostic')+btn('Mes progrès','progress')+
 btn('Ma revanche','review','teal',problems().length?'':'disabled')+btn('Mode ultime','ultime','dark')+btn('Défi chrono','chrono','quiet')+'</div>'+
 (problems().length?'':'<p>Ma revanche s’ouvrira quand une difficulté sera repérée.</p>')+'</section>'+
 '<section class="grid">'+Object.entries(activities).map(([id,[name,detail]])=>'<article class="card activity"><img src="images/'+id+'.webp" alt="" width="400" height="225"><div><h2>'+esc(name)+'</h2><p>'+esc(detail)+'</p><a class="button" href="?activite='+id+'" data-start="'+id+'">Choisir l’activité</a></div></article>').join('')+'</section>');
}
function profiles(){
 return hero('Profils locaux','Les profils restent dans ce navigateur. Exporte puis importe une sauvegarde pour changer d’ordinateur.')+
 '<section class="panel"><form id="new-profile"><label>Prénom ou pseudonyme <input name="name" maxlength="60" required autocomplete="off"></label> <button class="primary">Créer un profil</button></form><div class="row">'+
 store.profiles.map(p=>btn(p.name,'profile',p===user?'dark':'',val(p.id))).join('')+'</div><div class="row">'+btn('Exporter ce profil','export','',user?'':'disabled')+btn('Exporter tous les profils','export-all','',store.profiles.length?'':'disabled')+
 '<label>Importer une sauvegarde <input id="import" type="file" accept=".json,application/json"></label>'+btn('Supprimer ce profil','delete','quiet',user?'':'disabled')+'</div></section>'+nav();
}
function setup(){
 const isPath=mode==='parcours',memory=activity==='memory', mixed=activity==='mixte';
 const needOps=mixed;
 const typeOptions={mixte:'Séries mixtes',...Object.fromEntries(Object.entries(activities).map(([k,v])=>[k,v[0]]))};
 const shownActivities=mode==='ultime'||mode==='chrono'?{mixte:typeOptions.mixte}:typeOptions;
 const formats={qcm:'Choix multiples',ecrit:'Réponse écrite',mixte:'Mixte'};
 const halt=!isPath&&(!config.selected.length||mixed&&!config.ops.length);
 const label=isPath?'Parcours progressif':mode==='libre'?title(activity):modes[mode];
 const sizes=mode==='chrono'?{10:'10',20:'20',30:'30'}:{10:'10',20:'20',30:'30',50:'50'};
 return hero(label,isPath?'80 % de réussites autonomes à l’écrit pour valider une étape.':mode==='ultime'?'Une tentative. Toutes les corrections au bilan.':mode==='chrono'?'Défi volontaire. Le temps compte uniquement pendant la série.':'Prépare ta série.')+
 '<section class="panel">'+(isPath?'<h2>Choisis ton point d’entrée</h2><div class="grid">'+levels.map((name,i)=>btn((i+1)+' · '+name,'level',config.level===i+1?'dark':'',val(i+1)+' '+pressed(config.level===i+1))).join('')+'</div><p>Livrets au programme · '+stageTables(config.level).join(', ')+'</p>'+
 '<p>'+btn('Observer et comprendre les nouveaux livrets','observe','quiet')+'</p>':
 '<h2>Choisis tes livrets</h2><div class="row table-picker">'+tables.map(i=>btn(i,'table-toggle','',val(i)+' '+pressed(config.selected.includes(i)))).join('')+'</div>'+
 '<div class="row">'+[['Tous les livrets','all'],['Les fondations','base'],['Les intermédiaires','middle'],['Les défis','hard'],['Mes livrets à revoir','review'],['Effacer','none']].map(([n,k])=>btn(n,'preset','quiet',val(k))).join('')+'</div>'+
 '<div class="row">'+(mode==='libre'?select('activity','Activité',shownActivities,activity):'')+
 (memory?select('pairs','Paires',{4:'4',6:'6',8:'8',10:'10'},config.pairs)+select('memoryMode','Associations',{mul:'Multiplications',div:'Divisions',equivalent:'Opérations équivalentes',mixte:'Mixte'},config.memoryMode):
 select('size','Questions',sizes,config.size)+
 (['mixte','detecteur','diviseur'].includes(activity)?select('format','Réponses',formats,config.format):'')+
 (['detecteur','famille','batisseur'].includes(activity)?select('level','Niveau',{1:'1',2:'2',3:'3',4:'4'},config.level):'')+
 (mode==='libre'?select('order','Ordre',{mélangé:'Mélangé',suivi:'Livret dans l’ordre'},config.order)+
 select('focus','Révision',{générale:'Générale',ciblée:'Calculs à revoir en priorité'},config.focus)+
 select('help','Aides',{oui:'Disponibles',non:'Masquées'},config.help?'oui':'non'):''))+'</div>'+
 (needOps?'<fieldset><legend>Types de calcul</legend><div class="row">'+Object.entries(operations).map(([k,n])=>'<label><input type="checkbox" data-operation="'+k+'" '+(config.ops.includes(k)?'checked':'')+'> '+n+'</label>').join('')+'</div></fieldset>':'')+
 '<p>'+esc(memory?config.pairs+' paires · ':config.size+' questions · ')+esc(config.selected.length?config.selected.length+' livret(s) sélectionné(s)':'Sélectionne au moins un livret.')+'</p>')+
 btn('C’est parti !','begin','primary',halt?'disabled':'')+'</section>'+nav();
}
function grid(a,b){
 if(!tables.includes(a)||!tables.includes(b))return '';
 return '<div class="dot-grid" style="--cols:'+b+'" role="img" aria-label="'+a+' rangées de '+b+' points">'+Array.from({length:a*b},()=>'<span></span>').join('')+'</div>';
}
function observe(){
 const stage=[foundations,[3,4],[6,8],[7,9],[11,12],tables,tables,tables][config.level-1];
 return hero('Observer et comprendre')+'<div class="grid">'+stage.map(t=>'<article class="card"><h2>Livret de '+t+'</h2><p>'+esc(strategies[t-1][0])+'</p><p class="math">'+esc(strategy(t,3).detail)+'</p>'+grid(t,3)+'</article>').join('')+'</div>'+
 '<div class="row">'+btn('Reconnaître les produits','practice','',val('qcm'))+btn('Produire de tête','practice','',val('ecrit'))+btn('Revenir au parcours','back-setup','primary')+'</div>'+nav();
}
function tricks(){
 return hero('Mes astuces')+'<div class="grid">'+tables.map(t=>'<article class="card"><h2>Livret de '+t+'</h2><p>'+esc(strategies[t-1][1])+'</p><p class="math">'+esc(strategy(t,8).detail)+'</p>'+(t===3||t===7||t===8?grid(t,8):'')+'</article>').join('')+'</div>'+
 '<section class="panel"><p>Tu peux inverser les facteurs, partir d’un carré connu ou utiliser un double.</p><p class="math">7 × 8 = 8 × 7 = 56</p><p>Retrouve une division grâce à la multiplication correspondante : 56 ÷ 7 = 8.</p></section>'+nav();
}
function historicView(a,b){
 const kind=board.view;
 const form=kind==='factor'?(board.variant==='mr'?'mr':'ml'):kind==='other'?(['mp','dn','dd','dq'].includes(board.variant)?board.variant:'dn'):kind;
 return fact(a,b,form,a);
}
function boardScreen(progress){
 const now=Date.now(),q=historicView(board.a,board.b);
 const cache=new Map();
 for(const r of user?.records??[]){
  if(!cache.has(r.id))cache.set(r.id,[]);
  cache.get(r.id).push(r);
 }
 for(const rows of cache.values())rows.sort((a,b)=>a.at-b.at);
 const rowsFor=q=>cache.get(q.id)??[];
 const current=rowsFor(q),knowledge=mastery(current,now);
 const tableCell=(a,b,list=false)=>{
  const q=historicView(a,b), m=mastery(rowsFor(q),now),value=a*b,maskId=a+':'+b;
  const masked=board.fill&&board.mask.includes(maskId);
  if(masked){
   const valid=Number(board.values[maskId])===value&&String(board.values[maskId]??'').trim()!=='';
   return '<input aria-label="'+a+' fois '+b+'" data-table-input="'+maskId+'" inputmode="numeric" maxlength="3" value="'+esc(board.values[maskId])+'" class="'+(board.done?(valid?'good':'warn'):'')+'">';
  }
  const mark=progress?(list?q.calc+' · ':'')+statuses[m.status][0]:list?a+' × '+b+' = '+value:value;
  const label=progress?q.calc+' · '+statuses[m.status][1]:a+' × '+b+' = '+value;
  return btn(mark,'cell',(progress?m.status:'')+(a===b?' square':'')+(a===board.table||b===board.table?' highlighted':''),val(a+':'+b)+' aria-label="'+esc(label)+'" title="'+esc(label)+'"');
 };
 const table='<table class="livrets-table"><caption>'+esc(progress?'Carte des calculs de '+board.view:'Produits des livrets 1 à 12')+'</caption><thead><tr><th>×</th>'+tables.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+
 tables.map(a=>'<tr><th scope="row">'+a+'</th>'+tables.map(b=>'<td>'+tableCell(a,b)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const list='<div class="livret-list">'+tables.map(b=>'<div>'+((board.fill&&board.mask.includes(board.table+':'+b))?'<span>'+board.table+' × '+b+' = </span>':'')+tableCell(board.table,b,true)+'</div>').join('')+'</div>';
 const legend='<p class="legend">'+Object.entries(statuses).map(([id,[symbol,label]])=>'<span class="'+id+'">'+esc(symbol+' '+label)+'</span>').join(' ')+'</p>';
 const selected=progress?'<section class="panel"><h2>'+esc(q.calc)+'</h2><p>'+esc(statuses[knowledge.status][1])+' · Famille '+esc(q.group)+'</p>'+
 '<p>'+current.reduce((n,r)=>n+r.attempts,0)+' tentative(s) · '+Object.entries(stats).map(([s,label])=>esc(label)+' '+current.filter(x=>x.status===s).length).join(' · ')+'</p>'+
 '<p>Dernier entraînement · '+esc(current.length?new Date(current.at(-1).at).toLocaleDateString('fr-CH'):'—')+'</p>'+
 (current.some(x=>x.status==='fail'||x.status==='unknown'||x.attempts>1)?'<p>Erreurs récentes · '+esc(current.filter(x=>x.status==='fail'||x.status==='unknown'||x.attempts>1).slice(-4).map(x=>x.error||x.given).join(' · '))+'</p>':'')+
 '<p>Réactivation conseillée · '+esc(knowledge.dueAt?new Date(knowledge.dueAt).toLocaleDateString('fr-CH'):'—')+'</p><div class="row">'+btn('Retravailler ce calcul','cell-practice','primary')+btn('Travailler le livret de '+board.table,'table-practice')+'</div></section>':
 board.fill?'':'<section class="panel"><h2>'+board.a+' × '+board.b+' = '+board.b+' × '+board.a+' = '+board.a*board.b+'</h2>'+grid(board.a,board.b)+'</section>';
 const breakdown=progress?'<section class="panel"><h2>Bilan par livret</h2><div class="livret-results">'+tables.map(a=>{
  const states=tables.map(b=>mastery(rowsFor(historicView(a,b)),now).status);
  const count=s=>states.filter(x=>x===s).length;
  return '<p><strong>'+a+'</strong> · '+(12-count('unseen'))+' évalués, '+(count('mastered')+count('due'))+' maîtrisés, '+count('learning')+' en acquisition, '+count('difficult')+' à revoir, '+count('due')+' à réactiver, '+count('unseen')+' non évalués</p>';
 }).join('')+'</div></section>':'';
 return hero(progress?'Mes progrès':'Mon tableau des livrets')+
 '<section class="panel"><div class="row">'+select('board-table','Livret',Object.fromEntries(tables.map(n=>[n,n])),board.table)+
 (progress?select('board-view','Compétence',views,board.view)+
 (board.view==='factor'?select('board-variant','Position',{ml:'Premier facteur',mr:'Second facteur'},board.variant):
 board.view==='other'?select('board-variant','Position',{mp:'Produit',dn:'Dividende',dd:'Diviseur',dq:'Quotient'},board.variant):''):'')+
 ('<button class="quiet" type="button" data-action="list"><span class="wide-only">'+(board.list?'Voir la grille':'Voir la liste')+'</span><span class="narrow-only">'+(board.list?'Voir la liste':'Voir la grille')+'</span></button>')+
 (!progress?btn(board.fill?'Revenir au tableau':'Tableau à compléter','fill'): '')+'</div>'+
 (board.fill&&!progress?'<div class="row">'+btn('Ce livret','mask','',val('one'))+btn('Plusieurs livrets','mask','',val('several'))+btn('Mes difficultés','mask','',val('review'))+btn('Vérifier les cases','check-table','primary')+'</div>':'')+
 (progress?legend:'')+'<div class="'+(board.list?'display-list':'display-grid')+'">'+table+list+'</div>'+
 (board.fill&&board.done?info(board.mask.filter(id=>{const [a,b]=id.split(':').map(Number);return Number(board.values[id])===a*b;}).length+' / '+board.mask.length+' cases justes.'): '')+'</section>'+selected+breakdown+nav();
}
function memory(){
 const r=run(),m=r.memory;
 const cards=m.deck.map(c=>{
  const found=m.found.includes(c.id),open=m.open.includes(c.id);
  return btn(found||open?c.text:c.side,'card','memory-card '+c.side+(found?' found':'')+(open?' open':''),val(c.id)+' '+
    (found||open||m.open.length>=2?'disabled ':'')+' aria-label="'+esc(found||open?c.text:'Carte '+c.side)+'"');
 }).join('');
 return '<div class="row">'+btn('Enregistrer et quitter','leave','quiet')+'</div>'+hero('Le Memory des livrets','',true)+
  '<section class="panel"><p class="prompt">Retourne deux cartes de côtés différents pour associer leurs valeurs.</p>'+
  '<p>'+m.found.length/2+' / '+m.deck.length/2+' paires trouvées · '+m.moves+' essais</p><div class="memory-grid">'+cards+'</div>'+
  (m.open.length===2?info('Ces cartes ne forment pas une paire.'): '')+
  (m.open.length===2?btn('Retourner les cartes','memory-close','primary'):'')+'</section>';
}
function response(q,d){
 if(['choice','multi'].includes(q.kind)){
  const picks=Array.isArray(d.answer)?d.answer:[];
  return '<div class="answers">'+q.choices.map((value,i)=>btn(value,q.kind==='choice'?'one':'select','',val(i)+' '+
  pressed(picks.includes(value)||value===d.answer)+' '+(d.done?'disabled':''))).join('')+'</div>';
 }
 const input=(id,caption,numeric=true)=>'<label>'+esc(caption)+' <input data-field="'+id+'" '+(numeric?'inputmode="numeric"':'')+
  ' maxlength="'+(numeric?'5':'24')+'" autocomplete="off" value="'+esc(id==='single'?(typeof d.answer==='string'?d.answer:''):d.answer?.[id])+'" '+
  (d.done||id!=='single'&&d.locked[id]?'readonly':'')+'></label>';
 if(q.kind==='slots')return '<div class="slots">'+q.slots.map((s,i)=>input(i,s.calc)).join('')+'</div>';
 if(q.kind==='factors')return '<div class="slots">'+Array.from({length:q.want},(_,i)=>input(i,'Paire '+(i+1)+' (ex. 2 × 3)',false)).join('')+'</div>';
 return '<div class="large-answer">'+input('single','Ta réponse')+'</div>';
}
function exercise(){
 const r=run();if(r.mode==='memory')return memory();
 const q=current(r),d=r.draft,quiet=silent(r);
 const label=r.mode==='review'?(r.index<3?'Je m’entraîne':'Je vérifie'):(modes[r.mode]??title(r.activity));
 const feedback=d.done?'<div role="status" class="feedback '+(quiet?'neutral':d.result.ok?'good':'warn')+'">'+
 (quiet?'Réponse enregistrée.':'<strong>'+(d.result.ok?'✓ Bien joué !':'À retravailler')+'</strong><p>'+esc(explanation(q)??expected(q))+'</p>')+'</div>':
 d.tries&&!quiet?info(q.hint??'Vérifie ton calcul.','warn'):'';
 const triangle=q.triangle?'<div class="triangle" aria-label="Famille multiplicative">'+q.triangle.map((n,i)=>'<span class="node node'+i+'">'+esc(n??'?')+'</span>').join('')+'</div>':'';
 const allowHelp=!quiet&&r.help!==false;
 return '<div class="row">'+btn('Enregistrer et quitter','leave','quiet')+(r.mode==='chrono'?'<output id="chrono-time">'+esc(duration(elapsed()))+'</output>':'')+'</div>'+
 hero(label,'',true)+'<p class="crumb">Question '+(r.index+1)+' sur '+r.tasks.length+'</p>'+
 '<div class="bar" aria-hidden="true">'+r.tasks.map((_,i)=>'<span class="'+(i<r.index?'done':i===r.index?'current':'')+'"></span>').join('')+'</div>'+
 '<section class="panel"><p class="prompt">'+esc(q.prompt)+'</p>'+(q.calc?'<p class="math">'+esc(q.calc)+'</p>':'')+triangle+
 '<form id="response-form">'+response(q,d)+
 (!d.done?'<div class="row">'+(q.kind!=='choice'?'<button class="primary">Valider</button>':'')+
 (q.kind==='multi'?btn('Effacer','clear','quiet'):'')+(r.mode==='diagnostic'?btn('Je ne sais pas','unknown','quiet'):'')+'</div>':'')+'</form>'+
 (!d.done&&!quiet?'<p class="crumb">'+(2-d.tries)+' tentative'+(d.tries?'':'s')+' disponible'+(d.tries?'':'s')+'</p>':'')+
 '<div class="feedback-space">' + feedback+'</div>'+
 (d.done?btn(r.index===r.tasks.length-1?'Voir mon bilan':'Continuer','next','primary'):'')+
 (allowHelp&&!d.done?'<details id="help" '+(d.helpOpen?'open':'')+'><summary>Explique-moi</summary><p>'+esc(q.hint)+'</p>'+
 (q.a&&q.b?'<p>Sur un autre calcul · '+esc(strategy(q.a,q.b===3?4:3).detail)+'</p>':'')+'</details>':'')+'</section>';
}
function balance(){
 const r=run();
 if(r.mode==='memory')return hero('Memory terminé !')+'<section class="panel"><p class="score">'+r.memory.found.length/2+' paires</p><p>'+r.memory.moves+
  ' associations essayées. Le Memory entraîne la mémorisation des liens entre opérations et résultats.</p></section>'+nav();
 const count=s=>r.results.filter(x=>x.status===s).length,auto=count('auto');
 const written=r.results.filter(isWrittenProduction);
 const diagnosticStats=r.mode==='diagnostic'?'<h2>Repères par livret</h2><dl>'+tables.map(t=>{
  const entries=r.results.filter(x=>x.table===t),written=entries.filter(x=>x.status==='auto').length;
  return '<dt>Livret '+t+'</dt><dd>'+written+' / '+entries.length+' · '+(entries.length<2?'Peu évalué':written===entries.length?'Réussites sur les calculs testés':'À consolider')+'</dd>';
 }).join('')+'</dl><p>Point d’entrée conseillé · niveau '+(user.recommended??1)+'. Les autres produits restent non évalués.</p>'+btn('Ouvrir le parcours','recommended','primary'):'';
 const chronoResults=(user.chrono??[]).filter(s=>s.config===r.clockKey),previous=chronoResults.at(-2);
 const chrono=r.mode==='chrono'?'<p>Temps actif · '+esc(duration(r.elapsed??0))+
 (previous?'. Série comparable précédente · '+previous.score+'/'+previous.count+', '+esc(duration(previous.elapsed))+'.':'')+'</p>':'';
 return hero(r.mode==='diagnostic'?'Bilan du diagnostic':r.mode==='ultime'?'Épreuve terminée !':'Session terminée !')+
 '<section class="panel"><h2>Réussites autonomes</h2><p class="score">'+auto+' / '+r.results.length+'</p>'+chrono+
 '<dl>'+Object.entries(stats).map(([k,v])=>'<dt>'+esc(v)+'</dt><dd>'+count(k)+'</dd>').join('')+'</dl>'+
 '<p>Production écrite · '+written.filter(x=>x.status==='auto').length+' / '+written.length+
 ' · Reconnaissance par QCM · '+r.results.filter(x=>x.format==='choice'&&x.status==='auto').length+' / '+r.results.filter(x=>x.format==='choice').length+'</p>'+
 (r.mode==='parcours'?'<p>'+(auto/r.results.length>=.8?'Niveau validé.':'Tu peux refaire ce niveau.')+'</p>':'')+diagnosticStats+'</section>'+
 '<section class="panel"><h2>Retour sur tes réponses</h2>'+r.results.map(x=>'<article class="card"><h3>'+esc(x.calc||x.q.prompt)+'</h3><p class="feedback '+(x.status==='fail'||x.status==='unknown'?'warn':'good')+'">Ta réponse · '+esc(x.given)+'</p><p>Attendu · '+esc(x.expected)+'</p><p>'+esc(explanation(x.q,x.detail))+'</p></article>').join('')+'</section>'+
 '<div class="row">'+btn('Mes progrès','progress')+btn('Ma revanche','review','teal',problems().length?'':'disabled')+'</div>'+nav();
}
function review(){
 const issue=user.pending[reviewKey];
 if(!issue)return hero('Ma revanche')+'<div class="grid">'+problems().map(([id,p])=>btn(reviewLabel(p.q),'review-choice','',val(id))).join('')+'</div>'+nav();
 const q=issue.q;
 return hero('Je comprends')+'<section class="panel"><h2>'+esc(reviewLabel(q))+'</h2>'+
 '<p>Ta réponse · '+esc(issue.error)+'</p><p>Attendu · '+esc(issue.expected)+'</p><p>'+esc(issue.detail)+'</p>'+
 (q.a&&q.b&&q.form?grid(q.a,q.b)+'<p>Autre exemple · '+esc(strategy(q.a,q.b===3?4:3).detail)+'</p>':'')+
 '<p>Le calcul sera revu après quelques questions, puis lors d’une prochaine séance.</p>'+
 btn('Je m’entraîne','review-start','primary')+'</section>'+nav();
}
function render(focus=false){
 if(locked()&&!['game','menu','profiles','balance'].includes(page))page='menu';
 const pages={menu,profiles,setup,game:exercise,balance,review,astuces:tricks,observe,tableau:()=>boardScreen(false),progress:()=>boardScreen(true)};
 app.innerHTML=(notice?info(notice):'')+pages[page]();
 if(focus)app.querySelector('#screen')?.focus();
}
function download(entries){
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup(entries),null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='scool-maitre-des-livrets.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function setMask(kind){
 const choices=kind==='review'&&user?problems().map(([,x])=>x.q.a+':'+x.q.b).filter(s=>/^\d+:\d+$/.test(s)):
 (kind==='several'?[board.table,board.table%12+1,board.table%12+2>12?1:board.table%12+2]:[board.table]).flatMap(a=>[2,4,7,9,12].map(b=>a+':'+b));
 board.mask=choices.length?[...new Set(choices)]:[2,4,7,9,12].map(b=>board.table+':'+b);
 board.values={};board.done=false;
}
function validateAnswer(){
 if(!submit(user,run()))notice='Termine ta réponse avant de valider.';
 saveFirstLocks(run());
 save();render();
 const next=app.querySelector('[data-action=next]');
 (next??app.querySelector('input[data-field]:not([readonly])'))?.focus();
}
function beginSetup(){
 if(mode==='parcours'){start(progression(config.level),mode,{level:config.level,help:true});return;}
 if(activity==='memory'){
  const deck=memoryDeck(config.selected,config.pairs,config.memoryMode);
  start([],'memory',{memory:{deck,open:[],found:[],moves:0}});return;
 }
 let tasks=generateSeries({...config,activity,ordered:config.order==='suivi'});
 if(mode==='libre'&&config.focus==='ciblée'){
  const targeted=problems().map(([,p])=>p.q).filter(q=>q.form&&config.selected.includes(q.table)&&
   (activity==='mixte'?config.ops.includes(q.view==='mul'?'mul':q.view==='div'?'div':'hole'):q.activity===activity));
  // Replace only entries of the same livret and retain overall coverage.
  for(const q of targeted.slice(0,Math.floor(tasks.length/3))){
   const at=tasks.findIndex((t,i)=>i>1&&t.steps[0].table===q.table&&!t.targeted&&t.id!==q.id&&
    tasks[i-1]?.id!==q.id&&tasks[i+1]?.id!==q.id);
   if(at>=0)tasks[at]={...fromFact(q),targeted:true};
  }
 }
 const clockKey=JSON.stringify([config.selected.slice().sort((a,b)=>a-b),config.ops.slice().sort(),config.size,config.format]);
 start(tasks,mode,{help:config.help,clockKey,elapsed:0});
}

app.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='response-form'){if(page==='game'&&!run().draft.done)validateAnswer();return;}
 if(e.target.id!=='new-profile')return;
 const name=new FormData(e.target).get('name').trim();if(!name)return;
 const p=profile(name);store.profiles.push(p);activate(p.id);notice='';go(afterProfile);afterProfile='menu';
});
app.addEventListener('input',e=>{
 const id=e.target.dataset.field,key=e.target.dataset.tableInput;
 if(key){board.values[key]=e.target.value;return;}
 if(page!=='game'||id===undefined)return;
 const d=run().draft;if(id==='single')d.answer=e.target.value;else d.answer[id]=e.target.value;save();
});
app.addEventListener('change',async e=>{
 const op=e.target.dataset.operation;
 if(op){config.ops=e.target.checked?[...config.ops,op]:config.ops.filter(x=>x!==op);render();app.querySelector('[data-operation="'+op+'"]')?.focus();return;}
 if(e.target.id==='import'&&e.target.files[0]){
  try{const n=merge(store,JSON.parse(await e.target.files[0].text()));if(!user)activate(store.profiles[0]?.id);notice=n+' profil(s) importé(s).';save();}
  catch(err){notice=err.message;}
 }
 const id=e.target.dataset.config,value=e.target.value;
 if(id==='activity')useActivity(value);
 else if(id==='board-table'){board.table=Number(value);board.a=board.table;if(board.fill)setMask('one');}
 else if(id==='board-view'){board.view=value;board.variant=value==='factor'?'ml':'dn';}
 else if(id==='board-variant')board.variant=value;
 else if(['pairs','size','level'].includes(id))config[id]=Number(value);
 else if(id==='help')config.help=value==='oui';
 else if(id)config[id]=value;
 if(id||e.target.id==='import'){render();if(id)app.querySelector('[data-config="'+id+'"]')?.focus();}
});
app.addEventListener('toggle',e=>{
 if(page==='game'&&e.target.id==='help'&&!silent(run())){
  const d=run().draft;d.helpOpen=e.target.open;if(e.target.open)d.help=true;save();
 }
},true);
app.addEventListener('click',e=>{
 const open=e.target.closest('[data-start]');
 if(open){e.preventDefault();mode='libre';useActivity(open.dataset.start);if(requireProfile('setup'))go('setup');return;}
 const action=e.target.closest('[data-action]');if(!action)return;
 const {action:id,value}=action.dataset,r=run(),q=current(r),d=r?.draft;
 notice='';
 switch(id){
 case 'menu':case 'leave':go('menu');save();break;
 case 'profiles':go('profiles');break;
 case 'profile':activate(value);go('menu');break;
 case 'delete':if(confirm('Supprimer définitivement le profil « '+user.name+' » ?')){store.profiles=store.profiles.filter(p=>p!==user);activate(store.profiles[0]?.id??null);render();}break;
 case 'export':download([user]);break;
 case 'export-all':download(store.profiles);break;
 case 'resume':go('game');break;
 case 'abandon':if(confirm('Abandonner cette série ? Les résultats déjà enregistrés sont conservés.')){user.run=null;save();go('menu');}break;
 case 'libre':case 'ultime':case 'chrono':case 'parcours':case 'recommended':
  mode=id==='recommended'?'parcours':id;useActivity('mixte');
  if(mode==='parcours')config.level=id==='recommended'?user.recommended:Math.max(user?.recommended??1,user?.level??1);
  else if(mode!=='libre')config={...defaultConfig(),format:'ecrit'};
  if(requireProfile('setup'))go('setup');break;
 case 'daily':if(requireProfile()){activity='mixte';start(daily(user),'daily',{help:true});}break;
 case 'diagnostic':if(requireProfile()){activity='mixte';start(diagnostic(),'diagnostic');}break;
 case 'back-setup':go('setup');break;
 case 'observe':go('observe');break;
 case 'practice':{
  const stage=[foundations,[3,4],[6,8],[7,9],[11,12],tables,tables,tables][config.level-1];
  start(generateSeries({activity:'mixte',selected:stage,format:value,ops:['mul'],size:10}), 'libre',{help:true});
  break;
 }
 case 'table-toggle':{
  const n=Number(value);config.selected=config.selected.includes(n)?config.selected.filter(x=>x!==n):[...config.selected,n];render();
  app.querySelector('[data-action=table-toggle][data-value="'+n+'"]')?.focus();break;
 }
 case 'preset':config.selected=[...new Set(({all:tables,base:foundations,middle,hard:challenges,review:problems().map(([,p])=>p.q.table).filter(t=>tables.includes(t)),none:[]})[value])];render();break;
 case 'level':config.level=Number(value);render();break;
 case 'begin':beginSetup();break;
 case 'progress':if(requireProfile()){board.fill=false;go('progress');}break;
 case 'tableau':board.fill=false;board.view='mul';go('tableau');break;
 case 'astuces':go('astuces');break;
 case 'list':board.list=!board.list;render();break;
 case 'cell':[board.a,board.b]=value.split(':').map(Number);board.table=board.a;render();break;
 case 'fill':board.fill=!board.fill;if(board.fill)setMask('one');render();break;
 case 'mask':setMask(value);render();break;
 case 'check-table':board.done=true;render();break;
 case 'cell-practice':activity='mixte';start(targeted(historicView(board.a,board.b)),'libre',{help:true});break;
 case 'table-practice':
  activity='mixte';start(generateSeries({activity:'mixte',selected:[board.table],ops:board.view==='mul'?['mul']:board.view==='div'?['div']:['hole'],size:12}),'libre',{help:true});break;
 case 'review':reviewKey='';go('review');break;
 case 'review-choice':reviewKey=value;go('review');break;
 case 'review-start':activity='mixte';start(remedy(user.pending[reviewKey].q),'review',{help:true});break;
 case 'card':if(memoryFlip(r,Number(value))){save();go(r.complete?'balance':'game');}break;
 case 'memory-close':r.memory.open=[];save();render();break;
 case 'clear':if(!d.done){d.answer=[];save();render();}break;
 case 'select':
  if(!d.done){const x=q.choices[Number(value)];d.answer=d.answer.includes(x)?d.answer.filter(n=>n!==x):[...d.answer,x];save();render();app.querySelector('[data-action=select][data-value="'+value+'"]')?.focus();}
  break;
 case 'one':if(!d.done){d.answer=q.choices[Number(value)];validateAnswer();}break;
 case 'unknown':if(!d.done){d.answer={unknown:true};validateAnswer();}break;
 case 'next':
  save();if(advance(user,r)){go(r.complete?'balance':'game');save();}
  break;
 }
});
if(validActivity(requested))useActivity(requested);
render();
