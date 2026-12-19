import {rules,criteria,range,divisible,prime,factors,written,checkProduct,sieveSteps,series,assess,factOptions,explainNumber,explainPrime,equalSet} from './engine.mjs';
import {commonModes,huntModes,issueText,issueHints,isCommon,commonSeries,assessCommon,reviewConfig,multiples,formatFactors,pgdc,ppmc,commonDivisors,exponentMap,label as methodLabel} from './commons.mjs';
import {divisors} from './engine.mjs';
import {read,write,newProfile,backup,merge} from './storage.mjs';

const catalog=[
 ['div','Les clés de la divisibilité','Reconnais les critères et applique-les.'],
 ['prime','Le chasseur de nombres premiers','Trouve les nombres premiers dans une grille.'],
 ['sieve','Le crible mystérieux','Élimine les multiples pour révéler les nombres premiers.'],
 ['factor','La fabrique des facteurs','Décompose un nombre en facteurs premiers.'],
 ['hunt','La chasse aux multiples et aux diviseurs','Identifie et produis des multiples et des diviseurs.'],
 ['ppmc','Le rendez-vous des multiples — PPMC','Trouve le plus petit multiple commun.'],
 ['pgdc','Le partage parfait — PGDC','Trouve le plus grand diviseur commun.']
];
const activityTitle=id=>catalog.find(x=>x[0]===id)?.[1]??(id==='mixed'?'PPMC ou PGDC ?':id);
const issueNames={one:'Le statut de 1',odd:'Nombres impairs et nombres premiers',composite:'Reconnaître un nombre composé',
 factor:'Trouver un facteur premier',quotient:'Calculer le quotient',decomposition:'Terminer une décomposition',
 powers:'Utiliser les puissances',notation:'Écrire un produit',sieve:'Éliminer les multiples'};
const issueName=key=>key.startsWith('div-')?'Divisibilité par '+key.slice(4):issueNames[key]??issueText[key]??key;
const settings=(activity,extra={})=>({activity,level:2,count:5,aid:'guided',criteria:[...criteria],format:'any',method:activity==='mixed'?'mixed':'visual',topic:'both',arity:2,...extra});
const pathway=[
 ['Je découvre les critères de divisibilité',settings('div',{level:1,criteria:[2,3,5,10],types:['yes','match']})],
 ['J’applique les critères de divisibilité',settings('div',{criteria:[4,6,8,9,25,100],count:10,types:['find','digit','multi']})],
 ['Je découvre les nombres premiers avec le crible',settings('sieve',{level:1})],
 ['Je reconnais les nombres premiers',settings('prime')],
 ['Je décompose avec de l’aide',settings('factor')],
 ['Je décompose en toute autonomie',settings('factor',{aid:'free'})],
 ['J’utilise les puissances',settings('factor',{aid:'free',level:3,format:'alternate'})],
 ['Je distingue les multiples et les diviseurs',settings('hunt')],
 ['Je trouve les multiples et les diviseurs communs',settings('hunt',{topic:'common'})],
 ['Je découvre le PPMC',settings('ppmc')],
 ['Je calcule le PPMC en autonomie',settings('ppmc',{method:'free'})],
 ['Je découvre le PGDC',settings('pgdc')],
 ['Je calcule le PGDC en autonomie',settings('pgdc',{method:'free'})],
 ['Je choisis entre PPMC et PGDC',settings('mixed')]
];
const root=document.querySelector('#app'), db=read(localStorage);
let profile=db.profiles.find(p=>p.id===db.active), intended=null, storageMessage='';
const el=(tag,text,cls)=>{
 const n=document.createElement(tag);
 if(text!==undefined)n.textContent=text;
 if(cls)n.className=cls;
 return n;
};
const b=(label,action,cls='',disabled=false)=>{
 const n=el('button',label,cls);n.type='button';n.disabled=disabled;n.onclick=action;return n;
};
const a=(label,href)=>{const n=el('a',label);n.href=href;return n;};
const row=(...children)=>{const n=el('div',undefined,'row');n.append(...children);return n;};
const promptText=text=>el('p',text,'prompt');
function save(){
 try{write(localStorage,db);storageMessage='';}
 catch{storageMessage='Le navigateur ne peut pas sauvegarder. Exporte ton profil avant de fermer.';}
}
function page(title,active=false){
 root.replaceChildren();
 const nav=el('nav');
 nav.append(a('Retour au menu S-Cool','../../index.html'),b(profile?.name??'Profils',profiles,'utility'));
 const hero=el('header',undefined,active?'compact':'');
 hero.append(el('h1','Les maîtres des nombres'));
 const p=el('section',undefined,'panel'), h=el('h2',title);h.tabIndex=-1;p.append(h);
 root.append(nav,hero,p,el('footer','Parce que progresser, c’est cool !'));
 if(storageMessage)p.append(el('p',storageMessage,'incorrect'));
 h.focus({preventScroll:true});return p;
}
function back(p,active=false){
 p.append(row(b(active?'Enregistrer et quitter':'Retour aux activités',()=>{if(active)save();home();},'utility'),
  ...(active?[b('Retour aux activités',()=>{save();home();},'utility')]:[])));
}
function withProfile(fn){if(profile)fn();else{intended=fn;profiles();}}
function pick(p){
 db.active=p.id;profile=p;save();
 const next=intended;intended=null;
 if(next)next();else home();
}
function download(list){
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup(list),null,2)],{type:'application/json'}));
 const link=a('',url);link.download=list.length===1?'scool-nombres-profil.json':'scool-nombres-profils.json';
 link.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function profiles(message=''){
 const p=page('Profils locaux');
 p.append(el('p','Les profils sont enregistrés sur ce navigateur. Utilise l’export et l’import pour changer d’appareil.'));
 if(message)p.append(el('p',message,'hint'));
 for(const entry of db.profiles){
  p.append(row(b(entry.name+(entry===profile?' · actif':''),()=>pick(entry),'teal'),
   b('Exporter',()=>download([entry]),'utility'),
   b('Supprimer',()=>{
    if(!confirm('Supprimer le profil « '+entry.name+' » ?'))return;
    db.profiles=db.profiles.filter(x=>x!==entry);
    if(profile===entry){profile=null;db.active=null;}
    save();profiles();
   },'utility')));
 }
 const name=el('input'), form=el('form'), create=el('button','Créer un profil','primary');
 name.placeholder='Prénom ou pseudonyme';name.setAttribute('aria-label',name.placeholder);name.required=true;name.maxLength=60;
 form.append(row(name,create));form.onsubmit=e=>{
  e.preventDefault();if(!name.value.trim())return;
  const entry=newProfile(name.value.trim());db.profiles.push(entry);pick(entry);
 };
 const file=el('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 file.onchange=async()=>{
  try{
   if(!file.files[0])return;
   if(file.files[0].size>10000000)throw Error('Fichier trop volumineux.');
   const n=merge(db,JSON.parse(await file.files[0].text()));save();
   profiles(n?n+' profil(s) importé(s).':'Cette sauvegarde est déjà présente.');
  }catch(error){profiles(error.message);}
 };
 p.append(form,row(b('Importer une sauvegarde',()=>file.click(),'utility'),
  b('Exporter tous les profils',()=>download(db.profiles),'utility',!db.profiles.length)),file);
 back(p);
}
function home(){
 const p=page('Choisis une activité'), cards=el('div',undefined,'grid activity-grid');
 if(profile?.run)p.append(row(b('Reprendre · '+activityTitle(profile.run.config.activity),renderRun,'primary')));
 if(!profile?.run&&profile?.routeIndex!==undefined)p.append(row(b('Reprendre le parcours progressif',routePage,'primary')));
 for(const [i,[id,title,desc]] of catalog.entries()){
  const tile=b('',()=>withProfile(()=>setup(id)),'activity');
  const art=el('div',undefined,'art');
  if(i<4)art.style.backgroundPosition=(i%2*100)+'% '+(Math.floor(i/2)*100)+'%';
  else art.classList.add('art-'+id);
  const text=el('span');text.append(el('strong',title),el('small',desc));tile.append(art,text);cards.append(tile);
 }
 const hasIssues=Object.keys(profile?.difficulties??{}).length>0;
 p.append(cards,row(b('Parcours progressif',()=>withProfile(routePage),'primary'),
  b('Mode ultime',()=>withProfile(ultimateMenu),'teal'),b('Ma revanche',review,'teal',!hasIssues),
  b('Mes progrès',()=>withProfile(progressPage),'utility'),b('Aide-mémoire',reference,'utility',profile?.run?.mode==='ultimate')));
 if(!hasIssues)p.append(el('p','Ma revanche s’ouvre après une difficulté repérée.'));
}
function menu(label,options,value,action){
 const box=el('label',label+' '), sel=el('select');
 sel.setAttribute('aria-label',label);
 for(const [id,text] of options){const op=el('option',text);op.value=id;sel.append(op);}
 sel.value=value;sel.onchange=()=>action(sel.value);box.append(sel);return box;
}
function setup(activity,mode='free',config=settings(activity)){
 const p=page(mode==='ultimate'?'Mode ultime · '+activityTitle(activity):activityTitle(activity));
 if(profile.run)p.append(row(b('Reprendre · '+activityTitle(profile.run.config.activity),renderRun,'teal')));
 const set=(key,value)=>{config[key]=value;setup(activity,mode,config);};
 const levelNames=activity==='sieve'?['Jusqu’à 30','Jusqu’à 50','Jusqu’à 100']:
  activity==='prime'?['Jusqu’à 30','Jusqu’à 100','Jusqu’à 200']:
  activity==='factor'?['Découverte · 2 à 30','Entraînement · 2 à 100','Approfondissement · 2 à 500']:['Découverte','Entraînement','Approfondissement'];
 p.append(row(menu('Niveau',levelNames.map((name,i)=>[i+1,name]),config.level,x=>set('level',Number(x)))));
 if(activity!=='sieve')p.append(row(menu('Nombre de questions',[5,10,15,20].map(n=>[n,n]),config.count,x=>set('count',Number(x)))));
 if(activity==='div'){
  const field=el('fieldset');field.append(el('legend','Critères à travailler'));
  for(const d of criteria){
   const check=el('input');check.type='checkbox';check.checked=config.criteria.includes(d);
   check.onchange=()=>{
    config.criteria=check.checked?[...config.criteria,d].sort((a,b)=>a-b):config.criteria.filter(x=>x!==d);
    start.disabled=!config.criteria.length;
   };
   const label=el('label');label.append(check,el('span','Par '+d));field.append(label,' ');
  }
  p.append(field);
 }
 if(activity==='sieve'&&mode!=='ultimate')p.append(row(menu('Accompagnement',[['guided','Guidé'],['free','Autonome']],config.aid,v=>set('aid',v))));
 if(activity==='factor'){
  if(mode!=='ultimate')p.append(row(menu('Accompagnement',[['guided','Guidé'],['middle','Intermédiaire'],['free','Autonome']],config.aid,v=>set('aid',v))));
  if(mode==='ultimate'||config.aid==='free')p.append(row(menu('Écriture',[['any','Écriture au choix'],['alternate','Passer d’une écriture à l’autre']],config.format,v=>set('format',v))));
 }
 if(activity==='hunt')p.append(row(menu('Notions',huntModes,config.topic,v=>set('topic',v))));
 if(['ppmc','pgdc','mixed'].includes(activity)){
  const available=activity==='mixed'?[['mixed','Série mixte']]:mode==='ultimate'?commonModes.filter(([id])=>['free','context','mixed'].includes(id)):commonModes;
  if(!available.some(([id])=>id===config.method))config.method=available[0][0];
  p.append(row(menu('Type d’exercice',available,config.method,v=>set('method',v))));
  if(['free','factors','decompose'].includes(config.method))p.append(row(menu('Nombre d’entiers',[[2,'Deux'],[3,'Trois']],config.arity,v=>set('arity',Number(v)))));
  if(config.method!=='mixed')p.append(row(b('PPMC ou PGDC ?',()=>setup('mixed',mode),'teal')));
 }
 if(mode==='ultimate')p.append(el('p','Un essai par question. Les corrections apparaissent dans le bilan.'));
 const start=b('Commencer',()=>startRun(mode==='ultimate'?{...config,aid:'free'}:config,mode),'primary',activity==='div'&&!config.criteria.length);
 p.append(start);back(p);
}
function ultimateMenu(){
 const p=page('Mode ultime');
 p.append(promptText('Choisis la compétence à évaluer.'));
 for(const [id,title] of catalog)p.append(row(b(title,()=>setup(id,'ultimate'),'teal')));
 p.append(row(b('PPMC ou PGDC ?',()=>setup('mixed','ultimate'),'teal')));
 back(p);
}
function routePage(){
 const p=page('Parcours progressif');
 const index=profile.routeIndex??0;
 const list=el('ol');
 for(const [i,[title]] of pathway.entries()){
  const item=el('li',(i<index?'✓ ':'')+title);if(i===index)item.style.fontWeight='750';list.append(item);
 }
 p.append(list);
 if(index<pathway.length)p.append(b('Commencer l’étape',()=>startRun(pathway[index][1],'route'),'primary'));
 else p.append(el('p','Parcours terminé.'),b('Recommencer le parcours',()=>{profile.routeIndex=0;save();routePage();},'utility'));
 back(p);
}
function example(p,d){
 const n=({2:10346,3:10311,4:10724,5:10385,6:10344,8:14120,9:10422,10:10580,25:10375,100:10400})[d];
 const box=el('div',undefined,'hint');box.append(el('p',rules[d]));
 if([2,4,5,8,10,25,100].includes(d)){
  const k=d===8?3:[4,25,100].includes(d)?2:1,s=String(n), line=el('p',undefined,'rule-example');
  line.append(s.slice(0,-k),el('mark',s.slice(-k)));box.append(line);
 }
 box.append(el('p',explainNumber(n,d)));p.append(box);
}
function reference(){
 if(profile?.run?.mode==='ultimate'){home();return;}
 const p=page('Aide-mémoire');
 for(const d of criteria){p.append(el('h3','Divisibilité par '+d));example(p,d);}
 p.append(el('h3','Nombres premiers'),el('p','Un nombre premier possède exactement deux diviseurs positifs distincts, 1 et lui-même. '+explainPrime(1)),
  el('h3','Facteurs premiers'),el('p','84 = 2 × 2 × 3 × 7 = 2² × 3 × 7. L’exposant compte les occurrences du facteur.'));
 p.append(el('h3','Multiples et diviseurs'),el('p','6 × 4 = 24. 24 est un multiple de 6, et 6 est un diviseur de 24. Chaque entier positif est un multiple et un diviseur de lui-même. 1 divise tout entier positif. 0 est un multiple de tout entier positif et ne peut servir de diviseur.'),
  el('h3','Première rencontre ou plus grand partage ?'));
 const comparison=el('div',undefined,'grid common-columns');
 for(const [method,intro,reason] of [
  ['ppmc','Plus petit multiple commun','Pour que le résultat soit multiple des deux nombres, il faut assez d’occurrences de chaque facteur pour couvrir les deux décompositions.'],
  ['pgdc','Plus grand diviseur commun','Pour que le résultat divise les deux nombres, chacun de ses facteurs doit être présent dans les deux décompositions. Le plus petit exposant fixe combien de fois on peut le prendre.']
 ]){
  const card=el('div',undefined,'common-card'), values=[24,36];
  const answer=(method==='ppmc'?ppmc:pgdc)(...values);
  card.append(el('h4',methodLabel(method)+' · '+intro),el('p',reason),
   el('p','24 = 2³ × 3 · 36 = 2² × 3²'),el('p',methodLabel(method)+'(24 ; 36) = '+formatFactors(answer)+' = '+answer));
  comparison.append(card);
 }
 p.append(comparison);
 commonVisual(p,{type:'lines',values:[4,6],limit:24},12);
 commonVisual(p,{type:'lists',values:[18,24]},6);
 back(p);
}
function startRun(config,mode='free',questions=null){
 if(profile.run&&!confirm('Remplacer la série en cours ?'))return;
 if(config.activity==='prime'&&innerWidth<480)config={...config,maxCards:10};
 const limit=[30,50,100][config.level-1];
 const list=questions??(isCommon(config.activity)?commonSeries({...config,ultimate:mode==='ultimate'}):config.activity==='sieve'?[{kind:'sieve',limit}]:series(config));
 if(!list.length)return;
 profile.run={mode,config,questions:list,i:0,attempts:0,selection:[],inputs:{},feedback:null,results:[],steps:0,
  corrected:false,failed:false,stack:[],discarded:[],kept:[]};
 save();renderRun();
}
function note(key,q){
 if(!key)return;
 const old=profile.difficulties[key];
 profile.difficulties[key]={count:(old?.count??0)+1,example:q};
}
function resetStep(run){
 run.attempts=0;run.selection=[];run.inputs={};run.feedback=null;
}
function statusText(run,blind){
 if(blind)return '';
 return run.attempts?'Un essai disponible':'Deux essais disponibles';
}
function commonVisual(p,visual,highlight=null,showCommon=false){
 const {type,values,limit}=visual;
 if(type==='lines'){
  const chart=el('div',undefined,'number-lines');
  for(const n of values){
   const lane=el('div',undefined,'number-lane');
   lane.append(el('strong','Multiples de '+n));
   const track=el('div',undefined,'number-track');
   for(const value of multiples(n,limit)){
    const tick=el('span',String(value),'number-tick'+(value===highlight?' meeting':''));
    tick.style.left=(value/limit*100)+'%';track.append(tick);
   }
   lane.append(track);chart.append(lane);
  }
  p.append(chart);return;
 }
 const list=el('div',undefined,'grid common-columns');
 const common=type==='lists'&&(highlight!==null||showCommon)?commonDivisors(values):[];
 for(const n of values){
  const pane=el('div',undefined,'common-card');
  if(type==='factors')pane.append(el('p',n+' = '+formatFactors(n),'number'));
  else{
   pane.append(el('strong','Diviseurs de '+n));
   const chips=el('div',undefined,'row');
   for(const d of divisors(n))chips.append(el('span',String(d),'common-chip'+(d===highlight?' meeting':common.includes(d)?' shared':'')));
   pane.append(chips);
  }
  list.append(pane);
 }
 p.append(list);
 if(type==='factors'){
  const maps=values.map(exponentMap);
  const primes=[...new Set(maps.flatMap(m=>Object.keys(m).map(Number)))].sort((a,b)=>a-b);
  if(!primes.length)return;
  const table=el('table',undefined,'exponents');
  table.append(el('caption','Exposants dans les décompositions'));
  const head=el('tr');head.append(el('th','Premier'),...values.map(n=>el('th',String(n))));table.append(head);
  for(const prime of primes){
   const line=el('tr');line.append(el('th',String(prime)),...maps.map(m=>el('td',m[prime]??'—')));table.append(line);
  }
  p.append(table);
 }
}
function commonDescription(step){
 if(step.product)return formatFactors(step.product);
 if(step.fields)return step.fields.map(f=>f.label+' = '+f.answer).join(' · ');
 return step.expected.map(x=>x===true?'Oui':x===false?'Non':x).join(', ')||'Aucun';
}
function renderRun(){
 const run=profile?.run;
 if(!run){home();return;}
 const q=run.questions[run.i];
 const p=page((run.mode==='ultimate'?'Mode ultime · ':'')+activityTitle(run.config.activity),true);
 const blind=['ultimate','review-check'].includes(run.mode);
 const commonStep=q.kind==='common'?q.steps[run.steps]:null;
 const exploration=q.kind==='sieve'&&run.config.aid==='guided'&&!blind;
 const quotient=run.stack.at(-1)?.next??q.n;
 const stage=q.kind==='sieve'&&!blind?sieveSteps(q.limit)[run.steps]:null;
 const pbar=el('progress',undefined,'progress');
 pbar.max=run.questions.length;pbar.value=run.i;
 pbar.setAttribute('aria-label','Progression de la série');
 p.append(el('p',q.kind==='sieve'?'Grille de 1 à '+q.limit:'Question '+(run.i+1)+' sur '+run.questions.length+(commonStep&&q.steps.length>1?' · Étape '+(run.steps+1)+' sur '+q.steps.length:'')),pbar);
 const feedback=run.feedback, locked=Boolean(feedback?.locked);
 let answerDescription='';
 if(commonStep){
  const step=commonStep;
  p.append(promptText(step.prompt));
  if(step.context)p.append(el('p',step.context,'problem'));
  if(step.visual){
   const corrected=!blind&&locked&&step.visual.type!=='factors';
   const highlight=corrected&&step.key!=='hunt-cdivisor'?q.result:null;
   commonVisual(p,step.visual,highlight,!blind&&(step.showCommon||corrected&&step.key==='hunt-cdivisor'));
  }
  answerDescription=commonDescription(step);
  if(step.options){
   if(step.multi&&!step.expected.length)p.append(el('p','Tu peux valider une sélection vide.'));
   numberGrid(p,run,step.options,{single:!step.multi,locked,submit,blind});
  }else if(step.fields){
   inputForm(p,run,step.fields.map(f=>[f.id,f.label,true]),()=>submit({...run.inputs}),locked);
  }else inputForm(p,run,[['answer',step.entry==='product'?'Décomposition':step.entry==='list'?'Nombres':'Réponse',step.entry==='number']],()=>submit(run.inputs.answer),locked);
 }else if(q.kind==='factor'){
  if(q.aid==='free'){
   const instruction=q.format==='powers'?'Réécris le produit avec des puissances.':q.format==='expanded'?'Développe le produit en répétant les facteurs.':'Écris '+q.n+' comme produit de facteurs premiers.';
   p.append(promptText(instruction));
   if(q.format!=='any')p.append(el('p',written(factors(q.n),q.format==='expanded'),'number'));
   else p.append(el('p',String(q.n),'number'));
   answerDescription=written(factors(q.n),q.format!=='expanded');
   inputForm(p,run,[['product','Décomposition',false]],()=>submit(run.inputs.product),locked);
  }else{
   p.append(promptText(q.aid==='middle'?'Écris un facteur premier et calcule le quotient.':'Par quel nombre premier peux-tu diviser '+quotient+' ?'));
   const table=el('table',undefined,'factor-stack');table.setAttribute('aria-label','Décomposition verticale');
   const visibleStack=locked&&feedback.move?[...run.stack,feedback.move]:run.stack;
   for(const {n,d} of visibleStack){
    const tr=el('tr');tr.append(el('td',n),el('td',d));table.append(tr);
   }
   const tr=el('tr');const activeQuotient=visibleStack.at(-1)?.next??q.n;
   tr.append(el('td',activeQuotient),el('td',''));table.append(tr);p.append(table);
   if(visibleStack.length){
    const product=visibleStack.map(s=>s.d);
    p.append(el('p',activeQuotient===1?q.n+' = '+written(product)+' = '+written(product,true):
     'Produit provisoire · '+written(product)+' × '+activeQuotient));
   }
   const d=factors(quotient)[0];answerDescription=d+' donne '+quotient+' ÷ '+d+' = '+quotient/d+'.';
   if(q.aid==='middle')inputForm(p,run,[['factor','Facteur premier',true],['quotient','Quotient',true]],
    ()=>submit([run.inputs.factor,run.inputs.quotient]),locked);
   else{
    run.options??=factOptions(quotient);
    save();
    numberGrid(p,run,run.options,{single:true,locked,submit,blind});
   }
  }
 }else if(q.kind==='sieve'){
  const instruction=blind?'Sélectionne tous les nombres premiers de la grille.':{
   one:'Écarte le nombre 1.',pivot:exploration?'Choisis le plus petit nombre encore à examiner.':'Marque le prochain nombre premier.',
   multiples:'Sélectionne les multiples de '+stage?.p+' encore visibles.',finish:'Sélectionne tous les nombres encore à examiner.'
  }[stage.kind];
  p.append(promptText(instruction));
  if(exploration)p.append(el('p',({
   one:'1 possède un seul diviseur positif.',
   pivot:'Les multiples des nombres premiers déjà trouvés ont été écartés. Le plus petit nombre restant est donc premier.',
   multiples:'Garde le nombre premier et écarte ses multiples encore présents.',
   finish:'Les nombres restants sont premiers. Un nombre composé dans cette grille aurait déjà été éliminé.'
  })[stage.kind],'hint'));
  const expected=stage?.expected??range(1,q.limit).filter(prime);
  answerDescription=expected.join(', ');
  const single=stage?.kind==='one'||stage?.kind==='pivot';
  numberGrid(p,run,range(1,q.limit),{single,locked,submit,blind,sieve:true});
 }else{
  p.append(promptText(q.prompt));
  if(q.kind==='multi')p.append(el('p','Si aucun nombre ne convient, valide la sélection vide.'));
  if(q.clue)p.append(el('p',q.clue,'number'));
  answerDescription=q.expected.map(x=>x===true?'Oui':x===false?'Non':x).join(', ')||'Aucun des choix proposés';
  if(q.kind==='digit')inputForm(p,run,[['digit','Chiffre manquant',true]],()=>submit([Number(run.inputs.digit)]),locked,/^\d$/);
  else numberGrid(p,run,q.options,{single:!['multi','prime'].includes(q.kind),locked,submit,blind});
 }
 if(!blind&&!exploration&&!locked)p.append(el('p',statusText(run,blind),'notice'));
 if(feedback){
  const box=el('div',undefined,blind?'hint':feedback.ok?'correct':'incorrect');
  box.setAttribute('role','status');
  box.append(el('strong',blind?'Réponse enregistrée.':feedback.ok?'✓ Bonne réponse':feedback.locked?'! Correction':'! Essaie encore'));
  if(!blind)box.append(el('p',feedback.locked?feedback.detail:feedback.hint));
  p.append(box);
 }
 if(locked)p.append(b('Continuer',advance,'primary'));
 if(!blind&&!locked&&!exploration){
  const details=el('details');details.append(el('summary','Explique-moi'));
  if(commonStep)details.append(el('p',issueHints[commonStep.key]??'Vérifie que chaque facteur est premier et que leur produit redonne le nombre.'));
  else if(q.kind==='match')details.append(el('p','Repère si la règle porte sur une somme, sur la fin du nombre ou sur deux tests à passer.'));
  else if(q.d)example(details,q.d);
  else if(q.kind==='multi')for(const d of q.options)example(details,d);
  else if(q.kind==='prime'||q.kind==='sieve')details.append(el('p','Cherche exactement deux diviseurs positifs distincts. Par exemple, '+explainPrime(221)));
  else details.append(el('p',q.format!=='any'?'11³ signifie 11 × 11 × 11.':'Un facteur premier doit diviser le nombre sans reste. Dans 506, 2 convient car 506 ÷ 2 = 253.'));
  details.ontoggle=()=>{if(details.open){run.usedHelp=true;save();}};
  p.append(details);
 }
 back(p,true);
 function submit(value){
  if(run.feedback?.locked)return;
  let result, move;
  if(commonStep){
   result=assessCommon(commonStep,value);
  }else if(q.kind==='factor'){
   if(q.aid==='free'){
    if(!String(value??'').trim())return;
    result=checkProduct(value,q.n,q.format);
    if(!result.ok)result.hint=result.key==='powers'?'Vérifie combien de fois chaque facteur apparaît.':
     result.key==='notation'?'Sépare les facteurs par ×. Pour une puissance, tu peux écrire 2^3.':
     'Vérifie chaque facteur et multiplie-les pour retrouver le nombre de départ.';
    if(result.ok)result.detail=q.n+' = '+written(factors(q.n))+' = '+written(factors(q.n),true)+'.';
   }else{
    const d=Number(value[0]), next=quotient/d;
    const valid=prime(d)&&quotient%d===0;
    const ok=valid&&(q.aid!=='middle'||Number(value[1])===next);
    const fallback=factors(quotient)[0];
    move={n:quotient,d:valid?d:fallback,next:valid?next:quotient/fallback};
    result={ok,key:valid?'quotient':'factor',
     hint:valid?'Vérifie ton quotient en le multipliant par le facteur choisi.':'Choisis un nombre premier qui divise le quotient actuel sans reste.',
     detail:ok?quotient+' ÷ '+d+' = '+next+'.':
      (valid?'Le quotient exact est '+next+'. ':prime(d)?d+' ne divise pas '+quotient+' sans reste. ':d>1&&quotient%d===0?d+' divise '+quotient+', mais ce nombre est composé. ':d+' n’est pas un facteur premier valable. ')+
      'On poursuit avec '+move.n+' ÷ '+move.d+' = '+move.next+'.'};
   }
  }else if(q.kind==='sieve'){
   const expected=stage?.expected??range(1,q.limit).filter(prime);
   const ok=equalSet(value,expected);
   result={ok,key:'sieve',hint:stage?.p?'Vérifie quels nombres sont divisibles par '+stage.p+'.':'Vérifie les diviseurs des nombres encore à examiner.',
    detail:(ok?'Sélection correcte. ':'Sélection attendue · ')+answerDescription+'.'};
   if(stage)move={kind:stage.kind,expected};
  }else{
   result=assess(q,value);
   if(result.ok)result.detail=q.kind==='prime'?'Ces nombres ont exactement deux diviseurs positifs distincts.':
    q.kind==='multi'?'Chaque diviseur choisi donne un reste nul.':
    q.kind==='match'?rules[q.d]:
    explainNumber(q.kind==='digit'?Number(q.mask.replace('_',value[0])):q.n??value[0],q.d);
  }
  if(exploration&&!result.ok){
   run.feedback={...result,locked:false};
   save();renderRun();return;
  }
  run.attempts++;
  if(!result.ok&&!exploration&&run.mode!=='review-check')for(const key of result.keys?.length?result.keys:[result.key])note(key,q);
  const finished=blind||result.ok||run.attempts>=2;
  if(!exploration&&!result.ok&&finished)run.failed=true;
  if(!exploration&&!result.ok)run.corrected=true;
  run.feedback={...result,locked:finished,value,move,answerDescription};
  save();renderRun();
 }
}
function inputForm(p,run,fields,submit,locked,pattern=/^\d+$/){
 const form=el('form'), group=el('div',undefined,'input-row'), inputs=[];
 for(const [key,label,short] of fields){
  const input=el('input');input.setAttribute('aria-label',label);input.placeholder=label;
  input.autocomplete='off';input.disabled=locked;input.value=run.inputs[key]??'';
  if(short){input.className='short';input.inputMode='numeric';input.maxLength=5;}
  else input.maxLength=120;
  input.oninput=()=>{run.inputs[key]=input.value;save();};inputs.push([input,short]);group.append(input);
 }
 if(!locked){const go=el('button','Valider','primary');go.type='submit';group.append(go);}
 form.append(group);form.onsubmit=e=>{
  e.preventDefault();
  if(locked)return;
  const invalid=inputs.find(([input,short])=>short?!pattern.test(input.value.trim()):!input.value.trim());
  if(invalid){invalid[0].setCustomValidity('Écris une réponse valide.');invalid[0].reportValidity();invalid[0].setCustomValidity('');return;}
  submit();
 };
 p.append(form);
}
function numberGrid(p,run,values,{single,locked,submit,blind,sieve=false}){
 const area=el('div',undefined,'numbers'+(sieve?' sieve':''));
 for(const v of values){
  const eliminated=sieve&&run.discarded.includes(v), kept=sieve&&run.kept.includes(v);
  const selected=run.selection.includes(v), marked=!blind&&run.feedback?.value?.includes?.(v);
  const label=(eliminated?'× ':kept?'✓ ':marked&&run.feedback.ok?'✓ ':'')+(v===true?'Oui':v===false?'Non':v);
  const tile=b(label,()=>{
   if(single){run.selection=[v];submit([v]);return;}
   run.selection=selected?run.selection.filter(n=>n!==v):[...run.selection,v];save();renderRun();
   const replacement=[...root.querySelectorAll('[data-value]')].find(n=>n.dataset.value===String(v));replacement?.focus({preventScroll:true});
  },eliminated?'discarded':kept?'kept':marked&&run.feedback.ok?'correct':marked&&!run.feedback.ok&&single?'incorrect':selected?'selected':'',locked||eliminated||kept);
  tile.dataset.value=v;
  if(!single)tile.setAttribute('aria-pressed',String(selected));
  area.append(tile);
 }
 p.append(area);
 if(!single&&!locked)p.append(row(b('Annuler le dernier',()=>{run.selection.pop();save();renderRun();},'utility',!run.selection.length),
  b('Effacer',()=>{run.selection=[];save();renderRun();},'utility',!run.selection.length),
  b('Valider',()=>submit(run.selection.slice()),'primary')));
}
function advance(){
 const run=profile.run, q=run.questions[run.i], f=run.feedback;
 if(!f?.locked)return;
 const move=f.move;
 if(q.kind==='common'){
  run.commonHistory??=[];
  run.commonHistory.push({prompt:q.steps[run.steps].prompt,detail:f.detail,ok:f.ok});
  run.steps++;
  if(run.steps<q.steps.length){resetStep(run);save();renderRun();return;}
 }
 if(move){
  run.steps++;
  if(q.kind==='sieve'){
   const group=['one','multiples'].includes(move.kind)?run.discarded:run.kept;
   group.push(...move.expected);
   if(run.steps<sieveSteps(q.limit).length){resetStep(run);save();renderRun();return;}
  }else{
   run.stack.push(move);
   if(move.next>1){run.options=null;resetStep(run);save();renderRun();return;}
  }
 }
 const commonStep=q.kind==='common'?q.steps[run.steps]:null;
 const exploration=q.kind==='sieve'&&run.config.aid==='guided'&&run.mode!=='ultimate';
 const expected=q.kind==='factor'?q.n+' = '+written(factors(q.n))+' = '+written(factors(q.n),true):
  q.kind==='sieve'?'Nombres premiers · '+range(1,q.limit).filter(prime).join(', '):f.answerDescription;
 run.results.push({activity:run.config.activity,kind:q.kind,n:q.n,criteria:q.d?[q.d]:q.kind==='multi'?q.options:[],expected:q.kind==='common'?(q.operation?methodLabel(q.operation)+'('+q.values.join(' ; ')+') = '+q.result:expected):expected,detail:f.detail,
  ...(q.kind==='common'?{steps:run.commonHistory}:{}),
  outcome:exploration?'discovery':run.failed?'failed':run.corrected?'corrected':run.usedHelp?'assisted':'autonomous'});
 run.i++;run.steps=0;run.commonHistory=[];run.stack=[];run.discarded=[];run.kept=[];run.options=null;
 run.corrected=false;run.failed=false;run.usedHelp=false;resetStep(run);
 if(run.i===run.questions.length)finish(run);else{save();renderRun();}
}
function finish(run){
 profile.run=null;
 const routePassed=run.results.every(r=>r.outcome==='discovery')||run.results.filter(r=>r.outcome==='autonomous').length/run.results.length>=0.8;
 if(run.mode==='route'&&routePassed)profile.routeIndex=(profile.routeIndex??0)+1;
 if(run.mode==='review-train'){profile.review.phase='check';profile.review.training=run.questions[0];}
 if(run.mode==='review-check'){
  if(run.results.every(r=>r.outcome==='autonomous')){delete profile.difficulties[profile.review.key];profile.review=null;}
  else profile.review.phase='understand';
 }
 if(run.mode!=='review-train')profile.records.push(...run.results);
 save();
 const p=page('Bilan · '+activityTitle(run.config.activity));
 const count=k=>run.results.filter(r=>r.outcome===k).length;
 p.append(el('p',count('autonomous')+' réussite'+(count('autonomous')===1?' autonome':'s autonomes')+' · '+count('corrected')+' réussite'+(count('corrected')===1?'':'s')+' après correction · '+count('failed')+' non réussie'+(count('failed')===1?'':'s')+(count('assisted')?' · '+count('assisted')+' avec rappel':''),'score'));
 if(count('discovery'))p.append(el('p','Crible guidé terminé. Cette découverte est enregistrée sans score.'));
 const list=el('ul',undefined,'answer-log');
 for(const r of run.results){
  const item=el('li',(r.outcome==='failed'?'! ':'✓ ')+(r.n!==undefined&&r.kind!=='factor'?r.n+' · ':'')+r.expected);
  if(r.steps){
   for(const step of r.steps)item.append(el('p',(step.ok?'✓ ':'! ')+step.prompt+' '+step.detail));
  }else if(r.detail&&r.outcome==='failed')item.append(el('p',r.detail));
  list.append(item);
 }
 p.append(list);
 if(run.mode==='route'){
  if(!routePassed)p.append(el('p','Pour passer à l’étape suivante, réussis au moins 80 % des questions en autonomie. Tu peux prendre ta revanche ou refaire cette étape.','hint'));
  p.append(row(b(routePassed?'Étape suivante':'Reprendre cette étape',routePage,'primary')));
 }
 if(Object.keys(profile.difficulties).length)p.append(row(b('Ma revanche',review,'teal')));
 back(p);
}
const reviewNotes={
 one:'Un nombre premier a deux diviseurs distincts. 1 n’en a qu’un.',
 odd:'Être impair ne suffit pas. 27 = 3 × 9.',
 composite:'Teste aussi les diviseurs premiers au-delà de 2, 3 et 5. Par exemple, 119 = 7 × 17.',
 factor:'Le facteur choisi doit être premier et la division doit avoir un reste nul. Par exemple, 55 ÷ 5 = 11.',
 quotient:'Multiplie le quotient par le facteur. Par exemple, 6 × 7 = 42, donc 42 ÷ 7 = 6.',
 decomposition:'Vérifie que tous les facteurs sont premiers et que leur produit redonne le nombre.',
 powers:'L’exposant indique combien de fois le facteur apparaît. 3 × 3 × 3 s’écrit 3³.',
 notation:'On sépare les facteurs par ×. Pour taper 3³, on peut écrire 3^3.',
 sieve:'Au crible, on garde le nombre premier et on élimine seulement ses multiples encore présents.'
};
function review(){
 if(!profile){home();return;}
 const keys=Object.keys(profile.difficulties);
 if(!keys.length){home();return;}
 const state=profile.review??={key:keys[0],phase:'understand',training:null};
 if(!keys.includes(state.key)){state.key=keys[0];state.phase='understand';state.training=null;state.initial=null;}
 save();
 const key=state.key, issue=profile.difficulties[key];
 state.initial??=issue.example;save();
 const p=page(state.phase==='check'?'Je vérifie':'Je comprends');
 p.append(promptText(issueName(key)));
 if(state.phase!=='check'){
  const choices=el('div',undefined,'row');
  for(const k of keys)choices.append(b(issueName(k),()=>{profile.review={key:k,phase:'understand',training:null};save();review();},k===key?'teal':'utility'));
  p.append(choices);
  if(key.startsWith('div-'))example(p,Number(key.slice(4)));
  else p.append(el('p',reviewNotes[key]??issueHints[key],'hint'));
 }
 p.append(b(state.phase==='check'?'Vérifier sans aide':'Je m’entraîne',()=>{
  let conf, questions;
  if(issueText[key]){
   conf=reviewConfig(key,issue.example);
   questions=commonSeries(conf,[state.initial,state.training]);
  }else if(key.startsWith('div-')){
   const kind=issue.example?.kind;
   const type=kind==='multi'?'yes':['yes','find','digit','match'].includes(kind)?kind:'yes';
   conf=settings('div',{criteria:[Number(key.slice(4))],types:[type],count:1});
  }
  else if(key==='sieve'){
   conf=settings('sieve',{level:state.phase==='check'?2:1,count:1,aid:state.phase==='check'?'free':'guided'});
  }else if(['one','odd','composite'].includes(key))conf=settings('prime',{count:1,level:key==='composite'?3:2});
  else conf=settings('factor',{count:1,aid:['factor','quotient'].includes(key)?'middle':'free',
   format:key==='powers'?'alternate':'any'});
  if(!questions&&conf.activity!=='sieve')questions=series(conf,key,state.phase==='check'?state.training:issue.example);
  startRun(conf,state.phase==='check'?'review-check':'review-train',questions);
 },'primary'));back(p);
}
function progressPage(){
 const p=page('Mes progrès');
 for(const [id,title] of [...catalog,['mixed','PPMC ou PGDC ?']]){
  const records=profile.records.filter(r=>r.activity===id);
  const count=k=>records.filter(r=>r.outcome===k).length;
  const total=records.length-count('discovery');
  p.append(el('h3',title),el('p',total+' séries ou questions évaluées · '+count('autonomous')+' réussite'+(count('autonomous')===1?' autonome':'s autonomes')+' · '+count('corrected')+' réussite'+(count('corrected')===1?'':'s')+' après correction · '+count('failed')+' non réussie'+(count('failed')===1?'':'s')+(count('assisted')?' · '+count('assisted')+' avec rappel':'')));
  if(count('discovery'))p.append(el('p',count('discovery')+' grilles découvertes en mode guidé.'));
 }
 p.append(el('h3','Critères rencontrés'));
 for(const d of criteria){
  const seen=profile.records.filter(r=>r.criteria?.includes(d));
  const successes=seen.filter(r=>r.outcome==='autonomous').length;
  if(seen.length)p.append(el('p','Par '+d+' · '+successes+' réussite'+(successes===1?' autonome':'s autonomes')+' sur '+seen.length+' questions'));
 }
 const keys=Object.keys(profile.difficulties);
 if(keys.length)p.append(el('h3','À retravailler'),el('p',keys.map(issueName).join(' · ')),b('Ma revanche',review,'teal'));
 back(p);
}
const direct=new URLSearchParams(location.search).get('activite');
if(direct==='mixed'||catalog.some(x=>x[0]===direct))withProfile(()=>setup(direct));else home();
