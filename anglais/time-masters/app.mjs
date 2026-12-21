import {stories} from './expansion.mjs';
import {interviewGroups} from './interviews.mjs';
import {activities,spaces,questions,series,route,deck,expected,shuffle} from './engine.mjs';
import {families,irregular,regular,spelling} from './verbs.mjs';
import {reference,referenceFor} from './reference.mjs';
import {backup,load,merge,newProfile,save} from './storage.mjs';
import {advance,daily,dueDate,labels,passed,remediation,revisionKeys,run,silent,statuses,submit} from './progress.mjs';

const app=document.querySelector('#app'), notice=document.querySelector('#notice');
const data=load(localStorage);
let profile=data.profiles.find(p=>p.id===data.active);
const byId=Object.fromEntries(activities.map(a=>[a[0],a]));
const title=id=>byId[id]?.[1]??({diagnostic:'Diagnostic',ultime:'Mode ultime',daily:'The Daily Five',parcours:'Parcours progressif',review:'Je m’entraîne',verify:'Je vérifie'}[id]??'Série');
const el=(tag,text,cls)=>{
 const dom=document.createElement(tag);
 if(text!==undefined)dom.textContent=text;
 if(cls)dom.className=cls;
 return dom;
};
const button=(text,fn,style='',disabled=false)=>{
 const b=el('button',text,style);b.type='button';b.disabled=disabled;b.onclick=fn;return b;
};
const option=(text,value)=>new Option(text,value);
const select=(name,items,value)=>{
 const label=el('label',name), input=el('select');
 input.setAttribute("aria-label",name);
 for(const [text,id] of items)input.add(option(text,id));
 if(value!==undefined)input.value=value;
 label.append(input);return [label,input];
};
const row=(...items)=>{const node=el('div',undefined,'row');node.append(...items);return node;};
function panel(name){
 const node=el('section',undefined,'panel');
 if(name)node.append(el('h2',name));
 app.append(node);return node;
}
function persist(){
 try{save(localStorage,data);}
 catch{notice.textContent='Le navigateur ne peut plus enregistrer les modifications. Exporte ton profil pour les conserver.';}
}
function show(render){app.replaceChildren();render();}
function navigation(node){
 node.append(row(button('Retour aux activités',home,'utility')));
}
function illustration(path,style='section-art'){
 const img=el('img',undefined,style);img.src=path;img.alt='';img.loading='lazy';return img;
}
const restricted=()=>profile?.run&&!profile.run.complete&&profile.run.mode==='ultime';
function start(newRun){
 if(profile.run&&!profile.run.complete&&!confirm('Abandonner la série en cours et en commencer une nouvelle ?'))return;
 profile.run=newRun;persist();exercise();
}

function home(){
 window.scrollTo(0,0);
 show(()=>{
  const hero=panel('Master the past. Connect to the present.');
  hero.classList.add('hero');
  const art=el('img',undefined,'portal-art');art.src='portal.webp';art.alt='';art.width=1040;art.height=347;hero.append(art);
  hero.append(el('p','Explore les verbes anglais, raconte ce qui s’est passé et relie le passé au présent.'));
  if(!profile){hero.append(row(button('Créer un profil',profiles,'primary'),button('My Verb Book',book),button('Aide-mémoire',memo)));return;}
  if(profile.run&&!profile.run.complete)hero.append(button('Reprendre la série',exercise,'primary'));
  if(restricted()){
   hero.append(el('p','Ton Mode ultime est en cours. Reprends-le pour poursuivre, ou abandonne-le pour retrouver les outils.'));
   hero.append(button('Abandonner la série',()=>{if(confirm('Abandonner cette série ?')){discardUltimate();home();}},'utility'));
   return;
  }
  hero.append(row(button('Profils · '+profile.name,profiles,'utility')));
  for(const [i,name] of spaces.entries()){
   const section=panel(name), cards=el('div',undefined,'grid');
   const group=activities.filter(a=>a[2]===i||i===3&&a[0]==='quick');
   for(const [id,label,,description] of group){
    const card=el('div',undefined,'card');
    card.append(button(label,()=>setup(id,id==='quick'&&(i===3?'perfect':'past'))),el('p',description));
    cards.append(card);
   }
   section.append(illustration('images/space-'+i+'.webp'),cards);
  }
  const tools=panel('Mes outils');
  tools.append(row(button('Parcours progressif',path,'primary'),button('Diagnostic',()=>start(run('diagnostic',series(['collector','forms','ed','right','transform','pastRepair','builder','time','quick'],27,{written:true}))), 'utility'),
   button('The Daily Five',()=>{const tasks=daily(profile);if(tasks.length)start(run('daily',tasks));else notice.textContent='Aucune question quotidienne pour cette sélection.';}, 'dark'),button('Mode ultime',()=>setup('ultime'),'dark'),
   button('My Verb Book',book),button('Aide-mémoire',memo),button('Mes progrès',progress),
   button('Ma revanche',review,'teal',!Object.keys(profile.pending).length)));
  if(!Object.keys(profile.pending).length)tools.append(el('small','Ma revanche se débloque quand une difficulté est repérée.'));
 });
}

function discardUltimate(){
 // A completed result can stay in the history. A paused evaluation must not expose its answers.
 const r=profile.run;
 if(r?.mode==='ultime'&&!r.complete){
  const count=r.records.length;
  if(count)profile.records.splice(-count);
  profile.pending=r.pendingBefore??profile.pending;
 }
 profile.run=null;persist();
}

function profiles(){
 show(()=>{
  const p=panel('Profils locaux');navigation(p);
  p.append(el('p','Les profils sont enregistrés dans ce navigateur. Exporte puis importe un fichier pour changer d’ordinateur.'));
  const form=el('form'), label=el('label','Prénom ou pseudonyme'), input=el('input');
  input.required=true;input.maxLength=60;label.append(input);
  const create=el('button','Créer un profil','primary');form.append(label,create);
  form.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return;profile=newProfile(input.value.trim());data.profiles.push(profile);data.active=profile.id;persist();home();};
  p.append(form);
  const download=list=>{
   const url=URL.createObjectURL(new Blob([backup(list)],{type:'application/json'}));
   const a=el('a');a.href=url;a.download='time-masters-profils.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  for(const item of data.profiles)p.append(row(el('strong',item.name),button('Choisir',()=>{profile=item;data.active=item.id;persist();home();}),button('Exporter',()=>download([item]),'utility'),
   button('Supprimer',()=>{if(confirm('Supprimer le profil de '+item.name+' ?')){data.profiles=data.profiles.filter(x=>x!==item);if(profile===item){profile=null;data.active=null;}persist();profiles();}},'utility')));
  const importLabel=el('label','Importer un fichier de sauvegarde'), file=el('input');
  file.type='file';file.accept='application/json,.json';importLabel.append(file);
  file.onchange=async()=>{
   try{const count=merge(data,await file.files[0].text());persist();profiles();notice.textContent=`${count} profil(s) importé(s).`;}
   catch{notice.textContent='Impossible d’importer ce fichier. Vérifie qu’il provient de The Time Masters.';}
  };
  p.append(row(button('Tout exporter',()=>download(data.profiles),'utility',!data.profiles.length)),importLabel);
 });
}

function setup(id,initialTense){
 if(restricted())return home();
 window.scrollTo(0,0);
 show(()=>{
  const p=panel(title(id));navigation(p);
  const defaults=profile.config[id]??{};
  const [countLabel,count]=select('Questions',[5,10,15,20,30].map(n=>[n,n]),defaults.count??5);
  const [formatLabel,format]=select('Format',[['Choix proposés','choice'],['Production écrite quand le format le permet','written'],['Mixte','mixed']],defaults.format??(id==='ultime'?'written':'mixed'));
  const [typeLabel,type]=select('Verbes',[['Réguliers et irréguliers','mixte'],['Réguliers','réguliers'],['Irréguliers','irréguliers']],defaults.type);
  const [tenseLabel,tense]=select('Temps',[['Les deux temps',''],['Past simple','past'],['Present perfect','perfect']],initialTense||defaults.tense);
  const selection=new Set(defaults.verbs??irregular.map(v=>v.id));
  const rules=new Set(defaults.rules??spelling.map((_,i)=>i));
  const choose=el('fieldset'), legend=el('legend','Verbes irréguliers');
  const search=el('input');search.placeholder='Cherche un verbe ou une traduction';search.setAttribute('aria-label','Cherche un verbe ou une traduction');
  const [familyLabel,family]=select('Famille affichée',[['Toutes',''],...families.map((f,i)=>[f,i])]);
  const [scopeLabel,scope]=select('Compétence', [['Série mixte',''],...activities.filter(a=>a[0]!=='memory').map(a=>[a[1],a[0]])]);
  const list=el('div',undefined,'checks'), selected=el('p');
  const renderVerbs=()=>{
   list.replaceChildren();
   const query=search.value.toLowerCase().trim();
   for(const v of irregular.filter(v=>(family.value===''||v.family===Number(family.value))&&[v.id,v.fr].some(x=>x.includes(query)))){
    const l=el('label'), c=el('input');c.type='checkbox';c.checked=selection.has(v.id);
    c.onchange=()=>{if(c.checked)selection.add(v.id);else selection.delete(v.id);selected.textContent=`${selection.size} verbes sélectionnés`;};
    l.append(c,document.createTextNode(v.id+' · '+v.fr));list.append(l);
   }
   selected.textContent=`${selection.size} verbes sélectionnés`;
  };
  search.oninput=family.onchange=renderVerbs;
  const setVerbs=ids=>{selection.clear();ids.forEach(x=>selection.add(x));renderVerbs();};
  choose.append(legend,search,familyLabel,row(button('Tous',()=>setVerbs(irregular.map(v=>v.id))),button('Famille affichée',()=>setVerbs(irregular.filter(v=>family.value===''||v.family===Number(family.value)).map(v=>v.id))),button('Indispensables',()=>setVerbs(irregular.filter(v=>v.family===0).map(v=>v.id))),button('À revoir',()=>setVerbs(Object.values(profile.pending).map(p=>p.q.verb).filter(id=>irregular.some(v=>v.id===id)))),button('Effacer',()=>setVerbs([]),'utility')),selected,list);
  renderVerbs();
  const [pairsLabel,pairs]=select('Nombre d’associations',[4,6,8,10].map(n=>[n,n]),defaults.pairs??4);
  const [memoryLabel,memoryMode]=select('Association',[['Base ↔ prétérit','past'],['Base ↔ participe','participle'],['Prétérit ↔ participe','past-participle'],['Traduction ↔ base','translation'],['Triplets','triple']],defaults.memoryMode);
  if(id==='ultime')p.append(scopeLabel);
  if(['story','experience','builder'].includes(id))p.append(typeLabel);
  const [quickLabel,quick]=select('Variante',[['The Interview','interview'],['Construction guidée','guided'],['Reconnaissance','recognition'],['Réponse écrite','written']],defaults.quick);
  const [interviewLabel,interview]=select('Témoignage',[['Questions indépendantes',''],...interviewGroups.map(g=>[g.name,g.name])],defaults.interview);
  const [storyLabel,story]=select('Récit',[['Phrases indépendantes',''],...stories.filter(([,tense])=>tense===(id==='story'?'past':'perfect')).map(([name])=>[name,name])],defaults.story);
  const [rightLabel,rightLevel]=select('Difficulté',[['Tous les niveaux',''],['Compréhension élémentaire','1'],['Compréhension du contexte','2'],['Compréhension fine et déduction','3']],defaults.rightLevel);
  if(id==='quick')p.append(tenseLabel,quickLabel,interviewLabel);
  if(id==='story'||id==='experience')p.append(storyLabel);
  if(id==='right')p.append(rightLabel);
  if(id==='memory')p.append(pairsLabel,memoryLabel);
  else p.append(countLabel,formatLabel);
  const hasVerbs=['collector','forms','families','memory','story','experience','builder'].includes(id);
  if(hasVerbs)p.append(choose);
  if(['story','experience','builder'].includes(id))p.append(el('p','En mode mixte, la sélection ci-dessus filtre les verbes irréguliers. Les verbes réguliers restent inclus.','muted'));
  if(['ed','sound'].includes(id)){
   const group=el('fieldset');group.append(el('legend','Règles orthographiques'));
   for(const [i,name] of spelling.entries()){
    const l=el('label'), c=el('input');c.type='checkbox';c.checked=rules.has(i);
    c.onchange=()=>c.checked?rules.add(i):rules.delete(i);
    l.append(c,document.createTextNode(name));group.append(l);
   }
   p.append(group);
  }
  const adaptable=['ultime','collector','ed','story','experience','builder','magic','quick','pastRepair','perfectRepair'].includes(id);
  const adjustControls=()=>{
   const grouped=Boolean((id==='story'||id==='experience')&&story.value||id==='quick'&&quick.value==='interview'&&interview.value);
   countLabel.hidden=grouped;
   formatLabel.hidden=grouped&&id==='quick'||!adaptable||id==='quick'&&['guided','written','recognition'].includes(quick.value);
   interviewLabel.hidden=quick.value!=='interview';
  };
  quick.onchange=interview.onchange=story.onchange=adjustControls;
  adjustControls();
  const status=el('p');status.setAttribute('role','status');
  if(['collector','forms','story','experience','builder'].includes(id)){
   p.append(row(button('Utiliser ces verbes pour The Daily Five',()=>{
    if(!selection.size&&type.value!=='réguliers'){status.textContent='Choisis au moins un verbe irrégulier.';return;}
    profile.config.daily={verbs:[...selection],type:['collector','forms'].includes(id)?'irréguliers':type.value};
    persist();status.textContent='Sélection enregistrée pour les prochaines séries quotidiennes.';
   },'utility'),button('Rétablir le choix libre pour The Daily Five',()=>{
    delete profile.config.daily;persist();status.textContent='The Daily Five utilise de nouveau tous les verbes.';
   },'utility')));
  }
  p.append(status,button('C’est parti !',()=>{
   const config={count:Number(count.value),format:format.value,type:type.value,tense:tense.value,quick:quick.value,story:['story','experience'].includes(id)?story.value:'',interview:id==='quick'&&quick.value==='interview'?interview.value:'',rightLevel:rightLevel.value,pairs:Number(pairs.value),memoryMode:memoryMode.value,verbs:[...selection],rules:[...rules]};
   if(hasVerbs&&!selection.size&&config.type!=='réguliers'||['ed','sound'].includes(id)&&!rules.size){status.textContent='Sélectionne des verbes ou des règles pour lancer la série.';return;}
   if(id==='memory'){
    const cards=deck(config.pairs,config.memoryMode,config.verbs);
    if(cards.length<config.pairs*(config.memoryMode==='triple'?3:2)){status.textContent='Il faut davantage de verbes distincts pour ce plateau.';return;}
    profile.config[id]=config;
    start({mode:'memory',cards,open:[],found:[],complete:false});return;
   }
   const ids=id==='ultime'?(scope.value?[scope.value]:['collector','ed','story','right','transform','builder','experience','time','magic','quick']):[id];
   const opts={...config,written:config.format==='written'||id==='quick'&&quick.value==='written'};
   if(id==='quick'&&config.quick==='recognition')opts.written=false;
   if(id==='quick'&&config.interview)opts.written=false;
   if(id==='ultime'&&ids.some(x=>x.endsWith('Repair')))opts.written=true;
   let tasks=series(ids,config.count,opts);
   if(config.format==='mixed'&&!config.interview&&!(id==='quick'&&['guided','recognition','written'].includes(config.quick)))tasks=tasks.map((q,i)=>i%2&&['collector','ed','magic','quick'].includes(q.activity)?{...q,fields:q.fields.map(({choices,...f})=>f)}:q);
   if(!tasks.length){status.textContent='Cette sélection ne contient aucun exemple pour cette activité.';return;}
   if(config.story&&tasks.length!==stories.find(([name])=>name===config.story)[2].length){status.textContent='Ce récit contient des verbes exclus par ta sélection. Modifie la sélection ou choisis les phrases indépendantes.';return;}
   if(!config.story&&!config.interview&&tasks.length<config.count&&!confirm(`Cette configuration propose seulement ${tasks.length} questions différentes sur les ${config.count} demandées. Lancer la série plus courte ?`))return;
   profile.config[id]=config;
   start(run(id==='ultime'?'ultime':'libre',tasks,{activity:id,...(id==='ultime'?{pendingBefore:structuredClone(profile.pending)}:{})}));
  },'primary'));
 });
}

function path(){
 show(()=>{
  const p=panel('Parcours progressif');navigation(p);
  p.append(el('p','Les compétences sont fixées à chaque étape. Vise 80 % de réussites autonomes pour valider une étape.'));
  if(profile.recommended)p.append(el('p',`Après le diagnostic, nous te proposons de commencer au niveau ${profile.recommended}.`));
  const [entryLabel,entry]=select('Point de départ du parcours',route.map(([name],i)=>[`${i+1} · ${name}`,i+1]),profile.routeStart??1);
  p.append(entryLabel,button('Choisir ce niveau de départ',()=>{
   if(confirm('Commencer le parcours à ce niveau ? Les étapes déjà validées restent enregistrées.')){
    profile.routeStart=Number(entry.value);persist();path();
   }
  },'utility'));
  let previousValidated=true;
  route.forEach(([name,ids],i)=>{
   const section=el('section',undefined,'card');section.append(el('h3',`${i+1} · ${name}`));
   ids.forEach((id,j)=>{
    const validated=profile.milestones.includes(`${i+1}:${j}`);
    const available=i+1>=(profile.routeStart??1)&&(previousValidated||validated);
    const marker=validated?'✓ ':available?'':'🔒 ';
    section.append(row(button(marker+title(id),()=>{
     const config={written:true,...(i===0?{verbs:irregular.filter(v=>v.family===0).map(v=>v.id)}:{}),...(id==='quick'?{tense:i===5?'past':'perfect'}:{})};
     start(run('parcours',series([id],5,config),{activity:id,level:i+1,stage:j}));
    },'',!available)));
    if(i+1>=(profile.routeStart??1)&&!validated)previousValidated=false;
   });
   p.append(section);
  });
 });
}

function speak(text){
 const synth=window.speechSynthesis;
 const voices=synth?.getVoices()??[];
 const voice=voices.find(v=>v.lang==='en-GB')??voices.find(v=>v.lang.startsWith('en'));
 if(!voice){notice.textContent='Aucune voix anglaise disponible. Utilise la version écrite.';return;}
 const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;synth.cancel();synth.speak(u);
}
function exercise(){
 const r=profile.run;
 if(r.complete)return r.mode==='memory'?memory():results();
 if(r.mode==='memory')return memory();
 show(()=>{
  const q=r.tasks[r.index], d=r.draft;
  const p=panel(title(r.activity??r.mode));
  p.append(row(button('Enregistrer et quitter',()=>{persist();home();},'utility')));
  const bar=el('progress');bar.max=r.tasks.length;bar.value=r.index+(d.done?1:0);bar.setAttribute('aria-label','Progression');
  if(r.mode==='daily'&&r.tasks.length<5)p.append(el('p',`Ta sélection permet ${r.tasks.length} question(s) distincte(s) aujourd’hui.`,'muted'));
  p.append(el('p',`Question ${r.index+1} sur ${r.tasks.length}`,'muted'),bar,el('p',q.prompt,'prompt'));
  if(q.interview)p.append(el('h3',q.interview),illustration('images/context-'+(q.interview.length%2)+'.webp','context-art'));
  if(q.context){const brief=el('p',q.context,'brief');p.append(brief);}
  if(q.story){
   p.append(el('h3',q.story),illustration('images/context-'+(q.activity==='story'?2:3)+'.webp','context-art'));
   const previous=r.records.filter(record=>record.q.story===q.story);
   if(previous.length){
    const recap=el('details',undefined,'recap');recap.open=true;recap.append(el('summary','Relire le récit'));
    for(const record of previous)recap.append(el('p',record.q.completed));
    p.append(recap);
   }
  }
  const source=el('p',q.source,'source');source.lang='en';p.append(source);
  if(q.timeline&&!silent(r)&&d.done)p.append(timeline(q.fields[0].valid[0].startsWith('have ')||q.fields[0].valid[0].startsWith('has ')));

  if(q.audio)p.append(button('Écouter le verbe',()=>speak(q.audio),'utility'));
  const saveResponse=(i,value)=>{d.answer[i]=value;persist();};
  const respond=unknown=>{
   if(submit(profile,unknown)){persist();exercise();}
   else localStatus.textContent='Complète la réponse avant de valider.';
  };
  const form=el('form');form.onsubmit=e=>{e.preventDefault();respond(false);};
  const localStatus=el('p');localStatus.setAttribute('role','status');
  if(q.tokens){
   const tokens=d.tokens??=[];
   const assembled=row(...tokens.map((i,j)=>button(q.tokens[i],()=>{tokens.splice(j,1);updateTokens();})));
   const bank=row(...q.tokens.map((token,i)=>button(token,()=>{tokens.push(i);updateTokens();},'',d.done||tokens.includes(i))));
   if(d.done)assembled.querySelectorAll('button').forEach(b=>b.disabled=true);
   function updateTokens(){saveResponse(0,tokens.map(i=>q.tokens[i]).join(' '));exercise();}
   form.append(assembled,bank,row(button('Annuler le dernier',()=>{tokens.pop();updateTokens();},'utility',d.done),button('Effacer',()=>{tokens.length=0;updateTokens();},'utility',d.done)));
  }else for(const [i,f] of q.fields.entries()){
   if(f.choices){
    const options=row(...f.choices.map(x=>{
     const b=button(x,()=>{saveResponse(i,x);if(q.fields.length===1)respond(false);else exercise();},'',d.done||d.locked[i]);
     b.setAttribute('aria-pressed',String(d.answer[i]===x));return b;
    }));
    form.append(el('strong',f.label),options);
   }else{
    const label=el('label',f.label), input=el('input');
    input.type='text';input.autocomplete='off';input.spellcheck=false;input.value=d.answer[i]??'';input.disabled=d.done||d.locked[i];
    input.oninput=()=>saveResponse(i,input.value);
    label.append(input);form.append(label);
   }
  }
  if(!d.done&&(q.fields.length>1||!q.fields[0].choices))form.append(el('button','Valider','primary'));
  p.append(form,localStatus);
  if(!silent(r)&&!d.done){
   const aids=row(button('Explique-moi',()=>{
    d.help=true;persist();
    const [name,note]=reference[referenceFor[q.activity]??4];
    const aside=el('details');aside.open=true;aside.append(el('summary',name),el('p',note));aids.replaceWith(aside);
   },'utility'));
   if(q.words)aids.append(button('Aide-moi avec les mots',()=>{d.words=true;persist();aids.append(el('p',q.words));},'utility'));
   p.append(aids,el('small',d.attempts?'Une tentative restante.':'Deux tentatives disponibles.'));
  }
  if(r.mode==='diagnostic'&&!d.done)p.append(button('Je ne sais pas',()=>respond(true),'utility'));
  if(!d.done&&d.attempts&&!silent(r))p.append(el('p',q.hint,'feedback'));
  if(d.done){
   const message=silent(r)?'Réponse enregistrée.':d.result.ok?`✓ Bien joué ! ${q.explain}`:`Réponse attendue · ${expected(q)}. ${q.explain}`;
   const feedback=el('p',message,'feedback'+(!silent(r)&&d.result.ok?' ok':''));feedback.setAttribute('role','status');
   p.append(feedback,button('Continuer',()=>{
    advance(profile);
    if(r.complete&&r.mode==='diagnostic'){
     const first=r.records.find(x=>x.status!=='auto');
     const index=route.findIndex(([,ids])=>ids.includes(first?.q.activity));
     profile.recommended=index<0?8:index+1;
    }
    persist();window.scrollTo(0,0);exercise();
   },'primary'));
  }
 });
}

function memory(){
 show(()=>{
  const r=profile.run,p=panel('The Irregular Memory');
  p.append(row(button('Enregistrer et quitter',()=>{persist();home();},'utility')));
  const total=new Set(r.cards.map(c=>c.verb)).size;
  const matched=new Set(r.cards.filter(c=>r.found.includes(c.id)).map(c=>c.verb)).size;
  p.append(el('p',`${matched} / ${total} associations`));
  if(r.complete){
   p.append(el('h3','Mission accomplie !'),el('p','Toutes les associations sont trouvées.'),button('Rejouer',()=>setup('memory'),'primary'));
   navigation(p);return;
  }
  const board=el('div',undefined,'memory');
  for(const card of r.cards){
   const revealed=r.open.includes(card.id)||r.found.includes(card.id);
   board.append(button(revealed?card.text+' · '+card.label:card.label,()=>{
    r.open.push(card.id);
    const needed=r.cards.filter(c=>c.verb===card.verb).length;
    if(r.open.length===needed){
     if(r.open.every(id=>r.cards.find(c=>c.id===id).verb===card.verb)){r.found.push(...r.open);r.open=[];r.complete=r.found.length===r.cards.length;}
     else r.mismatch=true;
    }
    persist();memory();
   },r.found.includes(card.id)?'teal':revealed?'':'dark',revealed||r.mismatch));
  }
  p.append(board);
  if(r.mismatch)p.append(button('Retourner ces cartes',()=>{r.open=[];r.mismatch=false;persist();memory();},'primary'));
 });
}

function results(){
 show(()=>{
  const r=profile.run,p=panel('Bilan de la série');
  p.classList.add('hero');
  const n=r.records.filter(x=>x.status==='auto').length;
  p.append(el('h3',`${n} / ${r.records.length} réussites autonomes`));
  for(const [key,text] of Object.entries(statuses))p.append(el('p',text+' · '+r.records.filter(x=>x.status===key).length));
  for(const [yes,label] of [[true,'Production écrite'],[false,'Choix et assemblage']]){
   const records=r.records.filter(x=>x.production===yes);
   if(records.length)p.append(el('p',`${label} · ${records.filter(x=>x.status==='auto').length}/${records.length} en autonomie`));
  }
  if(r.mode==='parcours')p.append(el('p',passed(r)?'Étape validée.':'Tu peux retravailler cette étape.'));
  if(r.mode==='diagnostic')p.append(el('p',`Point d’entrée conseillé · niveau ${profile.recommended}. Le résultat donne un aperçu des compétences observées.`));
  if(r.mode==='verify')p.append(el('p',profile.pending[r.reviewKey]?'Cette difficulté reste à travailler. Trois nouveaux exemples réussis en autonomie sont nécessaires pour la retirer.':'Vérification réussie. Ton historique reste disponible.'));
  if(r.records.some(x=>x.lexicalHelp))p.append(el('p','Aide lexicale consultée · '+r.records.filter(x=>x.lexicalHelp).length+' question(s)'));
  if(r.mode==='diagnostic'){
   const summary=panel('Compétences observées');
   for(const skill of new Set(r.records.map(x=>x.q.skill))){
    const observed=r.records.filter(x=>x.q.skill===skill);
    summary.append(el('p',`${labels[skill]} · ${observed.filter(x=>x.status==='auto').length}/${observed.length} réponses autonomes`));
   }
  }
  const details=panel('Corrections');
  r.records.forEach(({q,answer,status})=>{
   const card=el('details',undefined,'card');card.append(el('summary',`${statuses[status]} · ${q.source}`),
    el('p',`Ta réponse · ${answer.join(' · ')||'Je ne sais pas'}`),el('p',`Réponse attendue · ${expected(q)}`),el('p',q.explain));
   details.append(card);
  });
  details.append(row(button('Parcours progressif',path,'primary'),button('Ma revanche',review,'teal',!Object.keys(profile.pending).length),button('Mes progrès',progress)));
  if(r.mode==='review'&&r.verify)details.append(button('Je vérifie',()=>start(run('verify',r.verify,{reviewKey:r.reviewKey})),'primary'));
  navigation(details);
 });
}

function progress(){
 show(()=>{
  const p=panel('Mes progrès');navigation(p);
  if(!profile.records.length){p.append(el('p','Tes résultats apparaîtront après tes premières réponses.'));return;}
  const map=el('details',undefined,'card');map.append(el('summary','Carte des verbes'));
  const search=el('input');search.placeholder='Chercher un verbe';search.setAttribute('aria-label','Chercher dans la carte des verbes');
  const listing=el('div',undefined,'grid');
  function verbs(){
   listing.replaceChildren();
   for(const v of [...irregular,...regular].sort((a,b)=>a.id.localeCompare(b.id)).filter(v=>v.id.includes(search.value.toLowerCase()))){
    const history=profile.records.filter(x=>x.q.verb===v.id);
    const card=el('details',undefined,'card');
    card.append(el('summary',v.id),el('p',v.fr));
    for(const [form,text] of [['base','Base'],['past','Prétérit'],['participle','Participe passé']]){
     const observed=history.filter(x=>revisionKeys(x.q).includes(v.id+':'+form));
     const written=observed.filter(x=>x.production),recent=written.slice(-5);
     const autonomous=written.filter(x=>x.status==='auto');
     const days=new Set(autonomous.map(x=>new Date(x.at).toISOString().slice(0,10)));
     const mastered=autonomous.length>=4&&days.size>=2&&recent.filter(x=>x.status==='auto').length>=Math.ceil(recent.length*.8);
     const label=!observed.length?'Non évalué':written.at(-1)?.status==='fail'?'À revoir':mastered?(Date.now()>=dueDate(written)?'À réactiver':'Maîtrisé'):autonomous.length>=2?'À consolider':'En acquisition';
     card.append(el('p',`${text} · ${label} · ${autonomous.length} production(s) autonome(s), ${observed.filter(x=>x.status==='auto'&&!x.production).length} reconnaissance(s) autonome(s)`));
    }
    const id='family' in v?'collector':'ed';
    card.append(button('Retravailler '+v.id,()=>start(run('libre',series([id],5,{written:true,verbs:[v.id],exactRegular:true}),{activity:id}))));
    listing.append(card);
   }
  }
  search.oninput=verbs;verbs();map.append(search,listing);p.append(map);
  for(const [key,label] of Object.entries(labels)){
   const records=profile.records.filter(r=>r.q.skill===key);
   if(!records.length)continue;
   const section=el('details',undefined,'card');
   section.append(el('summary',`${label} · ${records.length} réponse(s)`));
   for(const [status,text] of Object.entries(statuses))section.append(el('p',text+' · '+records.filter(r=>r.status===status).length));
   const written=records.filter(r=>r.production);
   section.append(el('p',`Production écrite autonome · ${written.filter(r=>r.status==='auto').length}/${written.length}`));
   p.append(section);
  }
 });
}

function review(){
 if(restricted())return home();
 show(()=>{
  const p=panel('Ma revanche');navigation(p);
  const entries=Object.entries(profile.pending);
  if(!entries.length)p.append(el('p','Aucune difficulté à retravailler pour le moment.'));
  const groups=Map.groupBy(entries,([key,item])=>item.skill??key);
  for(const [skill,items] of groups){
   const group=el('details',undefined,'card');group.open=true;
   group.append(el('summary',labels[skill]??'Formes à retravailler'));
   for(const [key,item] of items)group.append(row(button(item.q.verb?item.q.verb+' → '+item.expected:item.q.source,()=>understand(key,item),'teal')));
   p.append(group);
  }
 });
}
function understand(key,item){
 show(()=>{
  const p=panel('Je comprends');navigation(p);
  const skill=item.skill??key;
  p.append(el('h3',labels[skill]),el('p',item.q.source,'source'),el('p','Ta réponse · '+item.answer.join(' · ')),
   el('p','Réponse attendue · '+item.expected),el('p',item.q.explain));
  const pool=remediation(item,skill);
  if(pool.length>=4)p.append(el('p','Autre exemple · '+pool[0].explain));
  if(pool.length>=2){
   const training=pool.slice(0,pool.length>=5?2:1);
   const verify=pool.slice(training.length,training.length+3);
   p.append(button('Je m’entraîne',()=>start(run('review',training,{reviewKey:key,verify})),'primary'));
  }else p.append(el('p','Tu peux retravailler cette compétence dans l’activité d’origine. La vérification demande trois nouveaux exemples distincts.'));
 });
}
function timeline(connected){
 const figure=el('figure',undefined,'timeline');
 const axis=el('div',undefined,'axis');axis.append(el('span','Passé'),el('span','Maintenant'));
 const track=el('div',undefined,connected?'track connected':'track');
 track.setAttribute('aria-hidden','true');
 figure.append(axis,track,el('figcaption',connected?'Le contexte relie le passé à la situation présente.':'Le contexte situe le fait dans une période passée terminée.'));
 return figure;
}

function memo(){
 if(restricted())return home();
 show(()=>{
  const p=panel('Aide-mémoire');navigation(p);
  for(const [heading,note] of reference){
   const article=el('article',undefined,'card');article.append(el('h3',heading),el('p',note));
   if(heading==='Deux façons de parler du passé')article.append(timeline(false),timeline(true));
   p.append(article);
  }
 });
}

function book(){
 if(restricted())return home();
 show(()=>{
  const p=panel('My Verb Book');
  const controls=el('div',undefined,'print-hide');navigation(controls);
  const search=el('input');search.placeholder='Verbe ou traduction';search.setAttribute('aria-label','Rechercher dans le carnet');
  const [sortLabel,sort]=select('Classement',[['Ordre alphabétique','alpha'],['Par familles','family']]);
  const [filterLabel,filter]=select('Famille',[['Toutes',''],...families.map((f,i)=>[f,i])]);
  const columns=['Base verbale','Past simple','Past participle','Français'];
  const hidden=new Set(),picked=new Set();
  const table=el('table',undefined,'book');
  const selection=el('p'), selectedOnly=el('input');selectedOnly.type='checkbox';
  const only=el('label','Verbes sélectionnés uniquement ');only.append(selectedOnly);
  const printMode=el('h3');printMode.hidden=true;
  const contexts=new Map([...questions('story'),...questions('experience')].map(q=>[q.verb,q.explain]));
  const render=()=>{
   table.replaceChildren();
   const head=el('tr');for(const c of columns){const th=el('th',c);th.scope='col';head.append(th);}const th=el('th','Choix','print-hide');th.scope='col';head.append(th);
   const thead=el('thead');thead.append(head);table.append(thead);
   const query=search.value.toLowerCase().trim();
   const verbs=irregular.filter(v=>(!selectedOnly.checked||picked.has(v.id))&&(filter.value===''||v.family===Number(filter.value))&&[v.fr,...v.forms.flat()].some(s=>s.includes(query)));
   if(sort.value==='alpha')verbs.sort((a,b)=>a.id.localeCompare(b.id));
   const body=el('tbody');let family=-1;
   for(const v of verbs){
    if(sort.value==='family'&&v.family!==family){family=v.family;const tr=el('tr'), th=el('th',families[family]);th.colSpan=5;tr.append(th);body.append(tr);}
    const tr=el('tr');
    [...v.forms.map(f=>f.join(' / ')),v.fr].forEach((text,i)=>{
     const td=el('td');
     const reveal=()=>{td.textContent=text;if(i<3&&printMode.hidden)td.append(button('Écouter',()=>speak(v.forms[i][0]),'print-hide'));};
     if(hidden.has(i)){
      if(!printMode.hidden){td.textContent=' ';td.classList.add('print-blank');}
      else td.append(button('Voir',reveal,'utility'));
     }else reveal();
     tr.append(td);
    });
    const td=el('td',undefined,'print-hide'), b=button(picked.has(v.id)?'✓':'＋',()=>{if(picked.has(v.id))picked.delete(v.id);else picked.add(v.id);render();});
    b.setAttribute('aria-label','Sélectionner '+v.id);b.setAttribute('aria-pressed',String(picked.has(v.id)));td.append(b);tr.append(td);
    body.append(tr);
    if((v.note||contexts.has(v.id))&&!hidden.size&&printMode.hidden){const detail=el('tr'), cell=el('td',[v.note,contexts.get(v.id)].filter(Boolean).join(' · '),'muted');cell.colSpan=5;detail.append(cell);body.append(detail);}
   }
   table.append(body);selection.textContent=`${picked.size} verbes sélectionnés · ${verbs.length} affichés`;
  };
  search.oninput=sort.onchange=filter.onchange=selectedOnly.onchange=render;
  const mask=row(...columns.map((name,i)=>{
   const b=button(name,()=>{if(hidden.has(i))hidden.delete(i);else hidden.add(i);b.setAttribute('aria-pressed',String(hidden.has(i)));render();});
   b.setAttribute('aria-pressed','false');return b;
  }));
  const print=answer=>{
   const maskBefore=[...hidden];
   if(answer)hidden.clear();
   printMode.hidden=false;printMode.textContent=answer?'Corrigé · The Time Masters':'Fiche · The Time Masters';
   render();window.print();printMode.hidden=true;
   hidden.clear();maskBefore.forEach(i=>hidden.add(i));render();
  };
  controls.append(search,sortLabel,filterLabel,only,selection,el('strong','Colonnes à masquer'),mask,
   row(button('Imprimer la fiche',()=>print(false),'dark'),button('Imprimer le corrigé',()=>print(true),'utility')));
  p.append(controls,printMode,table);render();
 });
}
home();
