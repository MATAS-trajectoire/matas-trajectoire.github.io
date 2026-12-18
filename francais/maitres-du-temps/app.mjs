import {bank} from './forms.mjs';
import {activities,route,times,modes,persons,temporalLabel,personLabel,display,subject,descriptor,series,availablePeople,grade,explanation,shuffle,compound,components} from './engine.mjs';
import {read,write,newProfile,backup,merge,noteError} from './storage.mjs';
import {icon} from '../maitres-des-mots/ui.mjs?v=3';

const root=document.querySelector('#app');
const db=read(localStorage);
let profile=db.profiles.find(p=>p.id===db.active), intended=null, storageWarning='';
const allVerbs=Object.keys(bank);
const defaults=()=>({verbs:['être','avoir','aller','prendre','écrire'],times:[0,1,2,3,4],people:[0,1,2,3,4,5],count:5,memory:'visible'});
const title=id=>activities.find(a=>a[0]===id)?.[1]??{route:'Parcours progressif',ultimate:'Mode ultime',review:'Ma revanche'}[id];
const node=(tag,text,cls)=>{
 const el=document.createElement(tag);
 if(text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
};
const button=(text,fn,cls='',disabled=false)=>{
 const b=node('button',text,cls);b.type='button';b.disabled=disabled;b.onclick=fn;return b;
};
const link=(text,href)=>{
 const a=node('a',text);a.href=href;return a;
};
const row=(...children)=>{const r=node('div',undefined,'row');r.append(...children);return r;};
const grid=(children,cls='')=>{const r=node('div',undefined,'grid '+cls);r.append(...children);return r;};
function save(){
 try {write(localStorage,db);storageWarning='';}
 catch {storageWarning='La sauvegarde locale est indisponible. Exporte ton profil avant de fermer.';}
}
function page(heading,back=home,compact=false){
 root.replaceChildren();
 const nav=node('nav');
 nav.append(link('Bibliothèque S-Cool','../../index.html'),button(profile?.name??'Profils',profiles,'subtle tool'));
 const head=node('header',undefined,compact?'compact':'');
 head.append(node('h1','Les maîtres du temps'));
 const panel=node('section',undefined,'panel'), h=node('h2',heading);
 h.tabIndex=-1;
 panel.append(h);
 if(back)panel.append(row(button(compact?'Enregistrer et quitter':'Retour',back,'subtle tool')));
 root.append(nav,head,panel,node('footer','Parce que progresser, c’est cool !'));
 if(storageWarning)panel.append(node('p',storageWarning,'incorrect'));
 h.focus({preventScroll:true});
 return panel;
}
function requireProfile(action){
 if(profile)action();
 else {intended=action;profiles();}
}
function selectProfile(p){
 profile=p;db.active=p.id;save();
 const next=intended;intended=null;
 if(next)next();else home();
}
function textField(placeholder,value=''){
 const input=node('input');input.placeholder=placeholder;input.value=value;
 input.setAttribute('aria-label',placeholder);return input;
}
function select(options,current,fn,label){
 const s=node('select');s.setAttribute('aria-label',label);
 for(const [value,name] of options){const o=node('option',name);o.value=value;s.append(o);}
 s.value=current;s.onchange=()=>fn(s.value);return s;
}
function action(text,handler,style='',symbol='arrow',disabled=false){
 const b=button(text,handler,style,disabled);
 if(symbol)b.prepend(icon(symbol));return b;
}
function download(list){
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup(list),null,2)],{type:'application/json'}));
 const a=link('',url);a.download=list.length===1?'scool-temps-profil.json':'scool-temps-profils.json';
 a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function profiles(message=''){
 const p=page('Profils locaux',()=>{intended=null;home();});
 p.append(node('p','Un prénom, des initiales ou un pseudonyme suffisent. Les profils sont gardés dans ce navigateur. Utilise l’export pour les transférer vers un autre ordinateur.'));
 if(message)p.append(node('p',message,'hint'));
 for(const e of db.profiles){
  p.append(row(button(e.name+(profile?.id===e.id?' · profil actif':''),()=>selectProfile(e),'teal'),
   button('Exporter',()=>download([e]),'subtle tool'),
   button('Supprimer',()=>{
    if(!confirm('Supprimer le profil « '+e.name+' » et sa progression de ce navigateur ?'))return;
    db.profiles=db.profiles.filter(x=>x.id!==e.id);
    if(db.active===e.id){db.active=null;profile=null;}
    save();profiles();
   },'subtle tool')));
 }
 const form=node('form'), name=textField('Prénom, initiales ou pseudonyme');
 name.required=true;name.maxLength=60;
 const create=node('button','Créer un profil','primary');create.type='submit';
 form.append(row(name,create));form.onsubmit=e=>{
  e.preventDefault();if(!name.value.trim())return;
  const fresh=newProfile(name.value.trim());db.profiles.push(fresh);selectProfile(fresh);
 };
 const file=node('input');file.type='file';file.accept='.json,application/json';file.hidden=true;
 file.onchange=async()=>{
  try{
   if(!file.files[0])return;
   if(file.files[0].size>10000000)throw Error('Le fichier dépasse 10 Mo.');
   const n=merge(db,JSON.parse(await file.files[0].text()));save();
   profiles(n?n+' profil(s) importé(s). Les profils existants sont conservés.':'Cette sauvegarde est déjà présente.');
  }catch(error){profiles(error.message);}
 };
 p.append(form,row(button('Importer une sauvegarde',()=>file.click(),'subtle'),
  button('Exporter tous les profils',()=>download(db.profiles),'subtle',!db.profiles.length)),file);
}
function home(){
 const p=page('Choisis une activité',null);
 if(profile?.run)p.append(row(action('Reprendre · '+title(profile.run.mode),renderRun,'primary','play')));
 if(profile?.continuation&&!profile.run)p.append(row(action('Reprendre le parcours progressif',resumeRoute,'primary','route')));
 if(profile?.review&&!profile.run)p.append(row(action('Reprendre Ma revanche',review,'teal','target')));
 p.append(grid(activities.map(([id,name,description],i)=>{
  const b=button('',()=>requireProfile(()=>setup(id)),'activity');
  const art=node('div',undefined,'art');art.style.backgroundPosition=(i%3*50)+'% '+(Math.floor(i/3)*50)+'%';
  const copy=node('span');copy.append(node('strong',name),node('small',description));b.append(art,copy);return b;
 }),'activity-grid'));
 const difficulties=Object.keys(profile?.difficulties??{}).length;
 p.append(row(
  action('Parcours progressif',()=>requireProfile(()=>setup('route')),'primary','route'),
  action('Mode ultime',()=>requireProfile(()=>setup('ultimate')),'teal','cup'),
  action('Ma revanche',review,'teal','target',!difficulties),
  action('Mes progrès',()=>requireProfile(dashboard),'','chart'),
  action('Mes configurations',()=>requireProfile(configurations),'','clipboard'),
  action('Aide-mémoire',reference,'','book')));
 if(!difficulties)p.append(node('p','Ma revanche s’ouvre après une difficulté repérée.'));
}
function configurations(){
 const p=page('Mes configurations');
 for(const entry of profile.configurations){
  p.append(row(button(entry.name,()=>setup(entry.mode,structuredClone(entry.config),0,entry.id),'teal'),
   button('Renommer',()=>{
    const value=prompt('Nouveau nom de la configuration',entry.name)?.trim();
    if(value){entry.name=value.slice(0,60);save();configurations();}
   },'subtle tool'),
   button('Supprimer',()=>{
    if(confirm('Supprimer cette configuration ?')){
     profile.configurations=profile.configurations.filter(x=>x!==entry);save();configurations();
    }
   },'subtle tool')));
 }
 if(!profile.configurations.length)p.append(node('p','Tu peux enregistrer une configuration à la dernière étape de préparation.'));
}
const names=['Mes verbes','Mes modes et mes temps','Mes personnes','Nombre de questions'];
function check(name,selected,fn){
 const label=node('label'), input=node('input');input.type='checkbox';input.checked=selected;input.onchange=()=>fn(input.checked);
 label.append(input,node('span',name));return label;
}
const toggle=(array,value,on)=>on?[...new Set([...array,value])]:array.filter(x=>x!==value);
function setup(mode,config=structuredClone(profile.lastConfig??defaults()),step=0,editing=null){
 const p=page(title(mode));
 p.append(node('p','Étape '+(step+1)+' sur 4'),node('h3',names[step]));
 if(step===0){
  const list=node('div'), count=node('p'), search=textField('Rechercher un verbe');
  const presets=[[9],[10],[11],[9,10],[9,10,11]];
  function renderList(){
   count.textContent=config.verbs.length+' verbe(s) sélectionné(s)';
   list.replaceChildren();
   for(const year of [9,10,11]){
    const values=allVerbs.filter(v=>bank[v].year===year&&v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').includes(search.value.toLowerCase().replaceAll('’',"'").normalize('NFD').replace(/\p{M}/gu,'')));
    if(!values.length)continue;
    const field=node('fieldset');field.append(node('legend',year+'e'),grid(values.map(v=>check(v,config.verbs.includes(v),on=>{
     config.verbs=toggle(config.verbs,v,on);count.textContent=config.verbs.length+' verbe(s) sélectionné(s)';next.disabled=!config.verbs.length;
    }))));
    list.append(field);
   }
   if(!list.childElementCount)list.append(node('p','Aucun verbe trouvé.'));
  }
  const next=button('Continuer',()=>setup(mode,config,1,editing),'primary',!config.verbs.length);
  const set=values=>{config.verbs=values;renderList();next.disabled=!values.length;};
  search.oninput=renderList;
  p.append(row(...presets.map(years=>button(years.map(y=>y+'e').join(' et '),()=>set(allVerbs.filter(v=>years.includes(bank[v].year))),'subtle tool')),
   button('Tout sélectionner',()=>set(allVerbs.slice()),'subtle tool'),button('Tout désélectionner',()=>set([]),'subtle tool')),search,count,list,next);
  renderList();return;
 }
 if(step===1){
  const next=button('Continuer',()=>setup(mode,config,2,editing),'primary',!config.times.length);
  const options=node('div');
  function renderTimes(){
   options.replaceChildren();
   for(const [name] of modes){
    const field=node('fieldset');
    const indices=times.flatMap((t,i)=>t.mode===name?[i]:[]);
    const all=indices.every(i=>config.times.includes(i));
    field.append(node('legend',name),button(all?'Désélectionner le mode':'Sélectionner le mode',()=>{
     for(const i of indices)config.times=toggle(config.times,i,!all);renderTimes();
    },'subtle tool'),grid(indices.map(i=>check(times[i].name,config.times.includes(i),on=>{
     config.times=toggle(config.times,i,on);renderTimes();
    }))));
    options.append(field);
   }
   next.disabled=!config.times.length;
  }
  renderTimes();p.append(options,row(button('Précédent',()=>setup(mode,config,0,editing),'subtle'),next));return;
 }
 if(step===2){
  const eligible=availablePeople(config);
  const chosen=()=>config.people.some(i=>eligible.includes(i))||config.times.some(t=>t>=13);
  const next=button('Continuer',()=>setup(mode,config,3,editing),'primary',!chosen());
  const options=node('div');
  function renderPeople(){
   options.replaceChildren(grid(eligible.map(i=>check(persons[i],config.people.includes(i),on=>{
    config.people=toggle(config.people,i,on);next.disabled=!chosen();
   }))));
   next.disabled=!chosen();
  }
  if(eligible.length)p.append(row(...[['Toutes les personnes',[0,1,2,3,4,5]],['Singulier',[0,1,2]],['Pluriel',[3,4,5]],['Troisièmes personnes',[2,5]]].map(([name,arr])=>
   button(name,()=>{config.people=arr.filter(i=>eligible.includes(i));renderPeople();},'subtle tool'))));
  if(config.times.some(t=>t>=13))p.append(node('p','Les participes se travaillent sans pronom sujet.'));
  if(config.times.includes(12))p.append(node('p','À l’impératif, seules les personnes tu, nous et vous existent, sans pronom sujet.'));
  renderPeople();p.append(options,row(button('Précédent',()=>setup(mode,config,1,editing),'subtle'),next));return;
 }
 const limit=mode==='memo'?Math.min(config.count,innerWidth<520?6:8):config.count;
 const ordered=mode==='route'?route:[mode==='ultimate'?'write':mode];
 const plans=ordered.map(id=>({id,questions:series(config,id,id==='memo'?Math.min(config.count,innerWidth<520?6:8):limit)}))
  .filter(plan=>plan.questions.length>=(plan.id==='memo'?2:1));
 p.append(row(select([5,10,15,20].map(x=>[x,x+' questions']),config.count,v=>{config.count=Number(v);setup(mode,config,3,editing);},'Nombre de questions')));
 if(mode==='memo'||mode==='route')p.append(row(select([['visible','Association visible'],['hidden','Memory · cartes retournées']],config.memory,v=>{
  config.memory=v;setup(mode,config,3,editing);
 },'Variante du Mémo')));
 p.append(node('p',config.verbs.join(' · ')),node('p',config.times.map(temporalLabel).join(' / ')),
  node('p',config.people.filter(i=>availablePeople(config).includes(i)).map(i=>persons[i]).join(' · ')));
 if(mode==='route')p.append(node('p',plans.map(x=>title(x.id)).join(' → ')));
 if(!plans.length)p.append(node('p','Aucun exercice compatible. Choisis d’autres verbes, temps ou personnes.','incorrect'));
 else if(mode!=='route'&&plans[0].questions.length<config.count)
  p.append(node('p','Série adaptée à ta sélection · '+plans[0].questions.length+(mode==='memo'?' paires':' questions'),'hint'));
 const saveConfig=button(editing?'Enregistrer les modifications':'Mémoriser cette configuration',()=>{
  const existing=profile.configurations.find(x=>x.id===editing);
  const value=existing?.name??prompt('Nom de la configuration')?.trim();
  if(!value)return;
  if(existing)Object.assign(existing,{mode,config:structuredClone(config)});
  else profile.configurations.push({id:crypto.randomUUID(),name:value.slice(0,60),mode,config:structuredClone(config)});
  save();configurations();
 },'subtle');
 p.append(row(button('Précédent',()=>setup(mode,config,2,editing),'subtle'),saveConfig,
  button('Commencer',()=>{
   if((profile.run||(mode==='route'&&profile.continuation))&&!confirm('Remplacer la série interrompue par cette nouvelle série ?'))return;
   if(mode==='route')profile.continuation=null;
   profile.lastConfig=structuredClone(config);
   const [first,...rest]=plans;
   launch(mode,config,first,rest);
  },'primary',!plans.length)));
}
function launch(mode,config,plan,rest=[]){
 profile.run={mode,config,type:plan.id,questions:plan.questions,rest,i:0,step:0,
  attempts:0,questionErrors:0,failed:false,answers:[],results:[],response:'',tokens:[],feedback:null,
  memory:plan.id==='memo'?{cards:shuffle(plan.questions.flatMap((q,i)=>[{pair:i,kind:'clue',text:descriptor(q)},{pair:i,kind:'match',text:q.target}])),open:[],done:[],mistakes:0}:null};
 save();renderRun();
}
function renderRun(){
 const run=profile?.run;
 if(!run){home();return;}
 const blind=run.mode==='ultimate'||run.mode==='review-check';
 const p=page(title(run.type),()=>{save();home();},true);
 if(run.memory){renderMemory(p,run);return;}
 const q=run.questions[run.i], step=q.steps[run.step];
 const status=node('p',(run.i+1)+' / '+run.questions.length+(q.steps.length>1?' · Étape '+(run.step+1)+' / '+q.steps.length:''));
 const bar=node('progress',undefined,'progress');bar.max=run.questions.length;bar.value=run.i;bar.setAttribute('aria-label','Progression de la série');
 p.append(status,bar,node('p',step.prompt,'prompt'));
 if(q.type!=='identity'){
  const meta=node('div',undefined,'meta');
  for(const text of [q.v,times[q.t].mode,times[q.t].name,personLabel(q)])meta.append(node('span',text));
  if(['descendre','sortir','apparaître'].includes(q.v)&&compound.has(q.t))
   meta.append(node('span',q.v==='descendre'?'du bus':q.v==='sortir'?'du bâtiment':'sur l’écran'));
  p.append(meta);
 }
 if(q.line)p.append(node('p',q.line.charAt(0).toUpperCase()+q.line.slice(1),'sentence'));
 const feedback=run.feedback, locked=Boolean(feedback?.locked);
 if(!blind&&!locked)p.append(node('p',run.attempts?'Un essai disponible':'Deux essais disponibles'));
 const auto=Boolean(step.options), tiles=step.tiles;
 function submit(value){
  if(run.feedback?.locked||!value?.length)return;
  const result=grade(q,run.step,value);
  run.attempts++;
  if(!result.ok){
   run.questionErrors++;
   if(run.mode!=='review-check'&&run.mode!=='review-train')noteError(profile,q,result.type);
  }
  const end=blind||result.ok||run.attempts>=2;
  if(end&&!result.ok)run.failed=true;
  run.feedback={...result,locked:end,answer:Array.isArray(value)?value.join(' '):value};
  save();renderRun();
 }
 if(auto){
  p.append(grid(step.options.map(value=>{
   const marked=!blind&&feedback?.answer===value;
   return button(marked?(feedback.ok?'✓ ':'! ')+value:value,()=>submit(value),
    'choice'+(marked?(feedback.ok?' correct':' incorrect'):''),locked);
  }),'choice-grid'));
 }else if(tiles){
  const built=run.tokens.map(index=>button(tiles[index],()=>{
   run.tokens=run.tokens.filter(i=>i!==index);save();renderRun();
  },'teal',locked));
  p.append(node('p','Ta construction'),row(...built));
  p.append(row(...tiles.map((word,i)=>button(word,()=>{
   run.tokens.push(i);save();renderRun();
  },'choice',locked||run.tokens.includes(i)))));
  if(!locked)p.append(row(button('Annuler le dernier',()=>{run.tokens.pop();save();renderRun();},'subtle tool',!built.length),
   button('Tout effacer',()=>{run.tokens=[];save();renderRun();},'subtle tool',!built.length),
   button('Valider',()=>submit(run.tokens.map(i=>tiles[i])),'primary',!built.length)));
 }else{
  const form=node('form'), input=textField('Forme verbale',run.response);input.className='response';input.disabled=locked;
  const prefix=['write','machine','repair'].includes(q.type)?subject(q):'';
  if(prefix)form.append(node('strong',prefix+' '));
  form.append(input);
  if(!locked){
   const validate=node('button','Valider','primary');validate.type='submit';
   form.append(row(validate));form.onsubmit=e=>{e.preventDefault();submit(input.value.trim());};
   input.oninput=()=>{run.response=input.value;save();};
  }
  p.append(form);
  if(!locked&&!blind)p.append(row(...'àâçéèêëîïôùûü'.split('').map(char=>button(char,()=>{
   input.setRangeText(char,input.selectionStart,input.selectionEnd,'end');input.focus();
   run.response=input.value;save();
  },'subtle tool'))));
 }
 if(feedback){
  const f=node('div',undefined,blind?'hint':feedback.ok?'correct':'incorrect');f.setAttribute('role','status');
  f.append(node('strong',blind?'Réponse enregistrée.':feedback.ok?'✓ Réponse correcte':feedback.locked?'! Correction':'! À vérifier'));
  if(!blind&&!feedback.ok){
   if(feedback.locked)f.append(node('p','Réponse attendue · '+step.answers[0]),node('p',q.type==='identity'?feedback.hint:explanation(q)));
   else f.append(node('p',feedback.hint));
  }
  p.append(f);
 }
 if(locked)p.append(row(button('Continuer',advance,'primary')));
}
function advance(){
 const run=profile.run,q=run.questions[run.i],last=run.feedback;
 run.answers??=[];
 run.answers.push(last.answer);
 if(run.step===q.steps.length-1){
  const outcome=run.failed?'failed':run.questionErrors?'corrected':'autonomous';
  run.results.push({v:q.v,t:q.t,p:q.p,female:q.female,type:q.type,outcome,
   expected:q.type==='identity'?q.steps.map(s=>s.answers[0]).join(' · '):q.target,answer:run.answers.join(' · '),detail:explanation(q)});
  run.i++;run.step=0;run.questionErrors=0;run.failed=false;run.answers=[];
 }else run.step++;
 run.attempts=0;run.feedback=null;run.response='';run.tokens=[];
 save();
 if(run.i===run.questions.length)finish(run);else renderRun();
}
function renderMemory(p,run){
 const m=run.memory;
 if(m.done.length===run.questions.length){finish(run);return;}
 const mismatch=m.open.length===2;
 p.append(node('p',run.config.memory==='hidden'?'Retourne deux cartes. Associe chaque consigne à sa forme.':'Associe chaque carte bleue à sa forme sur une carte jaune.','prompt'),
  node('p',m.done.length+' / '+run.questions.length+' paires'));
 const cards=node('div',undefined,'memory');
 for(const [i,c] of m.cards.entries()){
  const done=m.done.includes(c.pair), active=m.open.includes(i);
  const visible=run.config.memory==='visible'||done||active;
  const tile=button(visible?c.text:(c.kind==='clue'?'Consigne':'Forme'),()=>{
   m.open.push(i);
   if(m.open.length===2){
    const [first,second]=m.open.map(index=>m.cards[index]);
    if(first.pair===second.pair){m.done.push(first.pair);m.open=[];}
    else m.mistakes++;
   }
   save();renderRun();
  },[c.kind,active?'selected':'',done?'done':''].join(' '),done||active||mismatch);
  if(!visible)tile.setAttribute('aria-label',(c.kind==='clue'?'Consigne':'Forme')+' · carte '+(i+1));
  cards.append(tile);
 }
 p.append(cards);
 if(mismatch)p.append(node('p','Ces cartes ne vont pas ensemble.','hint'),button('Continuer',()=>{m.open=[];save();renderRun();},'primary'));
}
function finish(run){
 const memory=run.memory;
 const check=run.mode==='review-check', training=run.mode==='review-train';
 if(check||training){
  profile.review.phase=check?(run.results.every(r=>r.outcome==='autonomous')?'done':'understand'):'check';
  if(check&&profile.review.phase==='done')delete profile.difficulties[profile.review.key];
 }
 if(!training&&!memory)profile.records.push(...run.results);
 if(memory)for(const q of run.questions)profile.records.push({v:q.v,t:q.t,p:q.p,type:'memo',outcome:'matched'});
 profile.run=null;save();
 const p=page(memory?'Toutes les paires sont réunies':check&&profile.review.phase==='done'?'Difficulté surmontée':'Bilan');
 if(memory)p.append(node('p',memory.done.length+' paires · '+memory.mistakes+' associations à revoir','score'));
 else{
  const count=type=>run.results.filter(r=>r.outcome===type).length;
  p.append(node('p',count('autonomous')+' / '+run.results.length+' · Score autonome','score'),
   node('p',count('autonomous')+' réussites autonomes · '+count('corrected')+' après correction · '+count('failed')+' non réussies'));
  const list=node('ul',undefined,'stats');
  for(const r of run.results){
   const item=node('li',(r.outcome==='autonomous'?'✓':r.outcome==='corrected'?'↻':'!')+' '+r.v+' · '+temporalLabel(r.t)+' · '+r.expected);
   if(r.outcome==='failed')item.append(node('p','Ta réponse · '+r.answer),node('p',r.detail));
   list.append(item);
  }
  p.append(list);
 }
 if(run.rest.length){
  const [first,...rest]=run.rest;
  // Keep the untouched route ready if the learner leaves the result screen.
  const nextPlan={...first};
  profile.continuation={config:run.config,first:nextPlan,rest};save();
  p.append(button('Étape suivante · '+title(first.id),resumeRoute,'primary'));
 }
 if(check||training)p.append(button(check?'Retour à Ma revanche':'Je vérifie',review,'teal'));
 else if(Object.keys(profile.difficulties).length)p.append(button('Ma revanche',review,'teal'));
}
function resumeRoute(){
 const {config,first,rest}=profile.continuation;
 profile.continuation=null;launch('route',config,first,rest);
}
function difficultyLabel(d){
 const v=d.q.v, t=temporalLabel(d.q.t);
 const labels={
 'mode':'Reconnaître le mode du verbe « '+v+' »',
 'temps':'Reconnaître le temps du verbe « '+v+' »',
 'infinitif':'Retrouver l’infinitif « '+v+' »',
 'personne':'Reconnaître ou employer la bonne personne de « '+v+' »',
 'auxiliaire':'Choisir le bon auxiliaire pour « '+v+' »',
 'accord':'Accorder correctement la forme de « '+v+' »',
 'participe passé':'Former le participe passé de « '+v+' »',
 'forme pronominale':'Employer le pronom réfléchi de « '+v+' »',
 'radical ou terminaison':'Conjuguer « '+v+' » correctement'
 };
 return (labels[d.type]??('Retravailler le verbe « '+v+' »'))+' — '+t;
}
function reviewMenu(){
 const p=page('Ma revanche');
 const list=Object.entries(profile.difficulties);
 if(!list.length){p.append(node('p','Aucune difficulté à retravailler pour le moment.'));return;}
 p.append(node('p','Choisis une difficulté à retravailler.','prompt'));
 for(const [key,d] of list){
  p.append(row(button(difficultyLabel(d),()=>{
   profile.review={key,phase:'understand'};save();review();
  },'teal')));
 }
}
function review(){
 if(!profile)return;
 if(profile.run){
  if(profile.run.mode.startsWith('review-')){renderRun();return;}
  if(!confirm('Remplacer la série interrompue pour ouvrir Ma revanche ?'))return;
  profile.run=null;save();
 }
 const list=Object.entries(profile.difficulties);
 let state=profile.review;
 if(!state||state.phase==='done'||!profile.difficulties[state.key]){
  if(!list.length){page('Ma revanche').append(node('p','Aucune difficulté à retravailler pour le moment.'));return;}
  reviewMenu();return;
 }
 const issue=profile.difficulties[state.key], target=issue.q;
 const config={...defaults(),verbs:[target.v],times:[target.t],people:[target.p]};
 const same=q=>q.p===target.p&&Boolean(q.female)===target.female;
 const grammarIssue=issue.activity==='identity';
 const types=grammarIssue?['identity','write']:state.phase==='check'?['machine','write']:
  compound.has(target.t)?['puzzle','mechanic','write']:
  issue.type==='mode'||issue.type==='temps'?['portal','mechanic','write']:['mechanic','write'];
 const plan=types.map(id=>({id,questions:series(config,id,8).filter(same).slice(0,1)})).find(x=>x.questions.length);
 const p=page(state.phase==='check'?'Je vérifie':'Je comprends');
 p.append(node('p',difficultyLabel(issue),'prompt'));
 if(state.phase!=='check'){
  const model=series(config,'write',8).find(same);
  if(model)p.append(node('p',explanation(model),'hint'));
  p.append(button('Choisir une autre difficulté',reviewMenu,'subtle tool'));
 }
 if(plan)p.append(button(state.phase==='check'?'Commencer sans aide':'Je m’entraîne',()=>{
  launch(state.phase==='check'?'review-check':'review-train',config,plan);
 },'primary'));
}
function reference(v=allVerbs[0],t=0){
 const p=page('Aide-mémoire');
 p.append(row(select(allVerbs.map(x=>[x,x]),v,x=>reference(x,t),'Verbe'),
  select(times.map((_,i)=>[i,temporalLabel(i)]),t,x=>reference(v,Number(x)),'Mode et temps')));
 const forms=series({verbs:[v],times:[t],people:[0,1,2,3,4,5],count:20},'write').sort((a,b)=>a.p-b.p||Number(a.female)-Number(b.female));
 if(!forms.length)p.append(node('p','Ce verbe n’a pas de forme dans ce mode et ce temps.'));
 if(compound.has(t))p.append(node('p','Temps composé · auxiliaire '+bank[v].aux+' dans l’emploi proposé, suivi du participe passé.','hint'));
 else p.append(node('p','Une forme simple s’écrit sans auxiliaire. Observe les différences entre les personnes.','hint'));
 const list=node('ul',undefined,'stats');
 for(const q of forms){
  const line=node('li',personLabel(q)+' · '+q.forms.map(f=>display(q,f)).join(' / '));
  const breakdown=components(q);
  if(breakdown.length){
   const parts=node('div',undefined,'meta');
   for(const [label,value] of breakdown)parts.append(node('span',label+' · '+value));
   line.append(parts);
  }
  list.append(line);
 }
 p.append(list);
}
function dashboard(by='v'){
 const p=page('Mes progrès');
 p.append(row(select([['v','Par verbe'],['mode','Par mode'],['t','Par temps'],['p','Par personne'],['type','Par activité'],['nature','Par nature de difficulté']],by,dashboard,'Regrouper les progrès')));
 const groups=new Map();
 for(const r of profile.records){
  const value=by==='v'?r.v:by==='mode'?times[r.t]?.mode:by==='t'?temporalLabel(r.t):by==='p'?(r.t>=13?'Participe':persons[r.p]):title(r.type);
  const row=groups.get(value)??{recognition:0,production:0,memory:0,total:0};
  row.total++;
  if(by==='nature')continue;
  if(r.outcome==='matched')row.memory++;
  else if(r.outcome==='autonomous'){
   if(['write','repair','machine'].includes(r.type))row.production++;else row.recognition++;
  }
  groups.set(value,row);
 }
 const list=node('ul',undefined,'stats');
 for(const [label,g] of groups)list.append(node('li',label+' · '+g.total+' exercices · '+g.recognition+' reconnaissances ou constructions autonomes · '+g.production+' productions autonomes · '+g.memory+' paires'));
 p.append(list);
 if(!groups.size&&by!=='nature')p.append(node('p','Les résultats apparaissent ici après ta première série.'));
 p.append(node('h3','Difficultés repérées'));
 const issues=Object.values(profile.difficulties);
 if(by==='nature'){
  const grouped=new Map();
  for(const d of issues)grouped.set(d.type,(grouped.get(d.type)??0)+d.count);
  for(const [type,count] of grouped)p.append(node('p',type+' · '+count));
 }else for(const d of issues)p.append(node('p',difficultyLabel(d)+' · '+d.count));
 if(!issues.length)p.append(node('p','Aucune difficulté enregistrée.'));
}
const direct=new URLSearchParams(location.search).get('activite');
if(activities.some(([id])=>id===direct))requireProfile(()=>setup(direct));else home();
