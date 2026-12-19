import {motto,grammar,levels,modes,serialize} from './bank.mjs?v=4';
import {keys,title,normalize,shuffle,classHelp,evaluate,session,candidates} from './engine.mjs?v=4';
import {load,save,note,summary,diagnosis,concern} from './progress.mjs?v=4';
import {practice} from './review.mjs?v=4';
import {stepsFor} from './stages.mjs?v=4';
import {actionCard,icon} from './ui.mjs?v=4';

const root=document.querySelector('#app'), params=new URLSearchParams(location.search);
const storage=params.has('validation')?sessionStorage:localStorage;
const state=load(storage), persist=()=>save(storage,state);
const library='../../index.html';
let run=null,recovery=null,progressive=false,level=Number(params.get('niveau'))||1,selected=[];
if(!Number.isInteger(level)||level<1||level>6)level=1;
const el=(tag,text='',cls='')=>{
 const n=document.createElement(tag);n.className=cls;
 if(text)n.textContent=text;
 return n;
};
function remember(){
 state.activeRun=run?{...run,level,selected,progressive,earlier:[...run.earlier],newIssues:[...run.newIssues]}:null;
 persist();
}
function resume(){
 const saved=state.activeRun;
 ({level,selected,progressive}=saved);
 run={...saved,earlier:new Set(saved.earlier),newIssues:new Set(saved.newIssues)};
 if(run.showSummary)camSummary(run.list[run.i]);else render();
}
function button(text,action,cls='primary'){
 const b=el('button',text,cls);b.type='button';b.addEventListener('click',action);return b;
}
function link(text,href){const a=el('a',text);a.href=href;return a;}
function photo(file,cls=''){const n=el('img','',cls);n.src='images/'+file+'.webp';n.alt='';return n;}
const pending=()=>Object.values(state.pending);
const allowed=()=>[...levels[level-1][1]];
const modeLabel=id=>modes.find(x=>x[0]===id)?.[1]??({diagnostic:'Diagnostic',ultime:'Mode ultime'})[id];
function confirmQuit(after){
 const dialog=el('dialog','','quit-dialog');
 const title=el('h2','Quitter l’activité ?');title.id='quit-title';
 dialog.setAttribute('aria-labelledby',title.id);
 const p=el('p','Ta partie en cours sera abandonnée. Les progrès déjà enregistrés seront conservés.');
 const buttons=el('div','','commands');
 const stay=button('Continuer à jouer',()=>dialog.close(),'secondary');
 const quit=button('Quitter',()=>{dialog.close();after();},'dark');
 buttons.append(stay,quit);dialog.append(title,p,buttons);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();stay.focus();
}
function shell(title,badge='FRANÇAIS · S-COOL'){
 root.replaceChildren();
 const nav=el('nav');
 const back=link('Retour à la bibliothèque',library);
 back.addEventListener('click',event=>{
  if(!recovery)return;
  event.preventDefault();confirmQuit(()=>{location.href=library;});
 });
 if(run)nav.append(button('Enregistrer et quitter',home,'quiet'));
 nav.append(back,(run||recovery)?button('Quitter l’activité',()=>confirmQuit(()=>{if(run){state.activeRun=null;persist();}home();}),'quiet'):
  button('Les maîtres des mots',home,'quiet'));
 const h=el('header','','mast');h.append(el('p',badge),el('h1','Les maîtres des mots'));
 const panel=el('section','','panel');
 const heading=el('h2',title);heading.tabIndex=-1;panel.append(heading);
 root.append(nav,h,panel);heading.focus({preventScroll:true});
 return panel;
}
function badge(c){
 const n=el('span',title(c),'class-badge');n.style.setProperty('--class-color',grammar[c][1]);return n;
}
function card(title,text,cls=''){
 const b=el('div','','bubble '+cls);
 if(title)b.append(el('strong',title));
 b.append(el('p',text));return b;
}
function actions(host,list){
 const row=el('div','','commands');for(const [text,fn,style] of list)row.append(button(text,fn,style));
 host.append(row);
}
function home(){
 run=recovery=null;progressive=false;
 const p=shell('Choisis ton activité');
 if(state.activeRun)actions(p,[
  ['Reprendre',resume,'primary'],
  ['Abandonner la partie',()=>{if(confirm('Abandonner cette partie en cours ?')){state.activeRun=null;persist();home();}},'quiet']
 ]);
 const grid=el('div','','mode-grid');
 for(const [id,label,description] of modes){
  const tile=el('article','','mode-card');
  const a=link(label,'?activite='+id);
  a.addEventListener('click',event=>{event.preventDefault();setup(id);});
  tile.append(photo(id),el('h3'),el('p',description));tile.querySelector('h3').append(a);
  grid.append(tile);
 }
 p.append(grid);
 const tools=el('div','','action-grid');
 tools.append(actionCard('Diagnostic','Fais le point','clipboard',()=>start('diagnostic')),
  actionCard('Mes progrès','Observe ton évolution','chart',dashboard),
  actionCard('Aide-mémoire','Retrouve les règles','book',reference),
  actionCard('Ma revanche',pending().length?'Retravaille tes difficultés':'Après une difficulté repérée','target',startReview,{style:'teal',disabled:!pending().length}));
 p.append(el('h3','À toi de jouer !'),
  actionCard('Parcours progressif','Progresse à ton rythme, niveau après niveau.','route',()=>{selected=[];level=1;setup('chasseur',true);},{style:'gold',wide:true}),
  el('h3','Mes outils'),tools,el('h3','Prêt à te dépasser ?'),
  actionCard('Mode ultime','Teste tes connaissances sans aucune aide.','cup',()=>setup('ultime'),{style:'ultimate',wide:true}),el('p',motto,'motto'));
}
function setup(id,fixed=false){
 progressive=fixed;
 const lockedClasses=fixed||id==='ultime';
 if(lockedClasses)selected=[];
 run=recovery=null;
 const p=shell(modeLabel(id));
 const description=id==='cameleon'?'Un même mot, plusieurs identités !':modes.find(m=>m[0]===id)?.[2]??'Les classes de l’épreuve dépendent du niveau.';
 p.append(el('p',description),el('h3','Choisis ton niveau'));
 const grid=el('div','','action-grid');
 for(const [[name],i] of levels.map((x,i)=>[x,i])){
  const b=button(name,()=>{
   level=i+1;setup(id,fixed);
  },'level-card');
  b.prepend(el('strong',String(i+1),'level-number'));
  b.setAttribute('aria-pressed',String(i+1===level));
  b.append(el('span',i+1===level?'✓':'○','indicator'));grid.append(b);
 }
 p.append(grid,el('h3',lockedClasses?'Classes du niveau':'Choisis les classes à travailler'));
 const options=el('div','','action-grid');
 function availableClasses(){
  if(id==='ultime')return allowed();
  return allowed().filter(c=>candidates(id,level,[c]).length);
 }
 const available=availableClasses();
 const unavailable=selected.filter(c=>!available.includes(c));
 if(unavailable.length){
  selected=selected.filter(c=>available.includes(c));
  p.append(card('Classes indisponibles à ce niveau',unavailable.map(title).join(' · ')+'. La sélection a été actualisée.'));
 }
 const message=el('p'), total=el('p');
 let plan=[];
 const go=actionCard('C’est parti !','','play',()=>start(id,plan),{style:'gold',wide:true});
 function filters(){
  options.replaceChildren();
  if(lockedClasses)options.append(classesRow(available));
  else {
  const all=button('Toutes les classes du niveau',()=>{selected=[];filters();},'all-classes');
  all.setAttribute('aria-pressed',String(!selected.length));options.append(all);
  for(const c of available){
   const current=selected.includes(c);
   const b=button(title(c),()=>{selected=current?selected.filter(x=>x!==c):[...selected,c];filters();},'select-class');
   b.style.setProperty('--class-color',grammar[c][1]);
   b.setAttribute('aria-pressed',String(current));
   b.append(el('span',current?'✓':'○','indicator'));options.append(b);
  }
  }
  plan=session(id,level,selected,{cover:lockedClasses});
  const missing=selected.filter(c=>!plan.some(t=>t.classes.includes(c)));
  go.disabled=!plan.length||!!missing.length;
  message.textContent=!plan.length?'Essaie un autre niveau ou d’autres classes.':missing.length?
   'Cette combinaison ne tient pas dans une session. Réduis la sélection ou choisis toutes les classes.':
   id==='ultime'?(selected.length?'Épreuve ciblée.':'Épreuve générale au niveau choisi.')+' Le bilan arrive à la fin.':
   (available.length<allowed().length?'Les cartes affichent les classes disponibles dans cette activité.':'');
  const n=new Set(plan.flatMap(t=>t.classes)).size;
  total.textContent='Niveau '+level+' · '+n+' classe'+(n===1?'':'s')+' · '+plan.length+' question'+(plan.length===1?'':'s')+' · '+(id==='ultime'?'Épreuve':'Entraînement');
 }
 p.append(options,el('h3','Ta mission'),total,message,go);
 if(id==='ultime')p.append(actionCard('Mode ultime général','Toutes les classes','cup',()=>{level=6;selected=[];start('ultime');},{style:'ultimate',wide:true}));
 p.append(el('p',motto,'motto'));filters();
}
function progress(host,i,total,sub=null,steps=0){
 const bar=el('div','','segments');bar.setAttribute('aria-hidden','true');
 for(let j=0;j<total;j++)bar.append(el('span','',j<i?'done':j===i?'current':''));
 host.append(el('p','Question '+(i+1)+' sur '+total+(sub?' · Étape '+sub+' sur '+steps:''),'counter'),bar);
}
function start(mode,plan=null){
 let list=plan??session(mode,level,selected,{cover:progressive||mode==='ultime'});
 if(params.has('validation')&&params.get('fixture')==='danseuse'&&mode==='chasseur'){
  const fixture=candidates('chasseur',3,['b']).find(t=>t.s.text==='La danseuse répète un pas ici.');
  if(fixture)list=[fixture];
 }
 if(params.has('validation')&&params.get('fixture')==='doublon'&&mode==='laboratoire'){
  const fixture=candidates(mode,6,[]).find(t=>t.id==='labo-0-7-0:1');
  if(fixture)list=[fixture];
 }
 if(params.has('validation')&&params.get('fixture')==='reparations'&&mode==='reparateur'){
  const examples=candidates(mode,6,[]);
  list=['repare-0-2','repare-0-3'].map(id=>examples.find(t=>t.id===id));
 }
 if(!list.length)return;
 if(state.activeRun&&!confirm('Abandonner la partie enregistrée et commencer une nouvelle partie ?'))return;
 run={mode,list,i:0,sub:0,stepRecords:[],records:[],hint:false,earlier:new Set(pending().map(p=>p.key)),newIssues:new Set()};
 recovery=null;remember();render();
}
function classesRow(keys){
 const row=el('div','','class-row');for(const c of keys)row.append(badge(c));return row;
}
function reference(){
 const p=shell('Aide-mémoire');
 p.append(card('Classe et fonction','Dans « Le train arrive », train est un nom. Le groupe « Le train » remplit la fonction de sujet. Une classe décrit le type de mot. Une fonction décrit son rôle dans la phrase.'));
 for(const [name,group] of [['Classes variables','ndavp'],['Classes invariables','brci']]){
  p.append(el('h3',name));
  for(const c of group){
   const row=card('',grammar[c][2]);row.prepend(badge(c));row.append(el('p',grammar[c][3]));p.append(row);
  }
 }
 p.append(card('Quelques repères','Ces manipulations sont des indices à combiner. Au, aux et du peuvent réunir une préposition et un déterminant. Dans les phrases du chasseur qui les contiennent, ces formes restent neutres. Une locution comme « près de » est une seule étiquette. Les conjonctions de coordination et de subordination sont rangées dans la même famille.'));
}
function dashboard(){
 const p=shell('Mes progrès');
 p.append(el('p','Les réussites autonomes sur plusieurs phrases différentes font avancer ton profil.'));
 for(const c of keys){
  const s=summary(state,c);
  const row=card('',s.status+' · '+s.tries+' réponses · '+s.good+' réussites · '+s.issues+' difficultés repérées');
  row.prepend(badge(c));
  if(s.recent)row.append(el('p','Derniers exemples : '+s.recent));
  row.append(button('Travailler cette classe',()=>{
   level=Math.max(1,levels.findIndex(([,group])=>group.includes(c))+1);selected=[c];setup('tri');
  },'secondary'));p.append(row);
 }
}
function buildWordLine(sentence,selection,onToggle){
 const span=el('div','','word-line');
 sentence.tokens.forEach((t,i)=>{
  if(!t.c){span.append(el('span',t.text,'punctuation'));return;}
  const tile=button(t.text,()=>{
   if(selection.has(i))selection.delete(i);else selection.add(i);
   tile.setAttribute('aria-pressed',String(selection.has(i)));
   onToggle?.(i);
  },'tile word');
  tile.dataset.word=i;
  tile.setAttribute('aria-pressed',String(selection.has(i)));span.append(tile);
 });
 return span;
}
const optionsFor=classes=>classes.map(c=>[c,title(c)]);
function highlighted(s,i){
 const p=el('p','','sentence');
 s.tokens.forEach((t,j)=>{
  if(j&&t.text!=='.'&&!s.tokens[j-1].text.endsWith('’'))p.append(' ');
  p.append(el(i===j?'strong':'span',t.text,i===j?'highlight':''));
 });
 return p;
}
function editor(host,placeholder='',initial=''){
 const box=el('textarea');box.placeholder=placeholder;box.value=initial;
 box.setAttribute('aria-label','Ta phrase');host.append(box);return box;
}
function editWords(host,undo,clear){
 const row=el('div','','commands word-edits');
 row.append(button('Annuler le dernier',undo,'secondary'),button('Tout effacer',clear,'quiet'));
 host.append(row);
}
function wordButtons(host,words){
 const built=el('div','','tokens constructed'),tiles=el('div','','tokens');
 built.setAttribute('aria-label','Ta construction');
 const picked=[];
 function remove(entry){
  picked.splice(picked.indexOf(entry),1);entry.source.disabled=false;entry.token.remove();
 }
 for(const word of shuffle(words)){
  const entry={};
  entry.source=button(word,()=>{
   entry.source.disabled=true;picked.push(entry);built.append(entry.token);
  },'tile');
  entry.token=button(word,()=>remove(entry),'tile');
  entry.token.setAttribute('aria-label','Retirer '+word);
  entry.word=word;tiles.append(entry.source);
 }
 host.append(built,tiles);
 editWords(host,()=>{if(picked.length)remove(picked.at(-1));},()=>[...picked].forEach(remove));
 return ()=>picked.length?serialize(picked.map(({word})=>({text:word}))):null;
}
function taskUI(host,t,submit,{blind=false}={}){
 const controls=el('div','','exercise');
 controls.dataset.task=t.id;controls.dataset.kind=t.kind;
 host.append(controls);
 let getter;
 if(t.kind==='hunt'){
  const picked=new Set();
  if(t.count&&!blind)controls.append(el('p',t.count+' mot'+(t.count>1?'s':'')+' à trouver.'));
  const wordline=buildWordLine(t.s,picked,()=>{
   for(const tile of wordline.querySelectorAll('.word'))tile.classList.remove('wrong','good');
  });
  controls.append(wordline);
  const toggle=i=>wordline.querySelector('[data-word="'+i+'"]')?.click();
  editWords(controls,()=>toggle([...picked].at(-1)),()=>[...picked].forEach(toggle));
  getter=()=>[...picked];
 }else if(t.kind==='single'||t.kind==='tri'){
  if(t.kind==='tri')controls.append(highlighted(t.items[0].s,t.items[0].index));
  else if(t.line){
   const p=el('p','','sentence');
   const found=t.word?t.line.match(new RegExp('(?<![\\p{L}])'+t.word+'(?![\\p{L}])','iu')):null;
   if(found)p.append(t.line.slice(0,found.index),el('strong',found[0],'highlight'),t.line.slice(found.index+found[0].length));
   else p.textContent=t.line;
   controls.append(p);
  }
  const choices=t.kind==='single'?t.options:optionsFor(t.choices);
  const row=el('div','','option-row');
  for(const [value,label] of shuffle(choices)){
   const b=button(label,()=>{
    for(const item of row.children)item.classList.remove('wrong');
    submit(t.kind==='tri'?[value]:value,b);
   },'option');
   const line=t.optionLines?.[value],word=t.optionWords?.[value];
   if(line&&line!==word){
    const match=line.match(new RegExp('(?<![\\p{L}])'+word+'(?![\\p{L}])','iu'));
    if(match)b.replaceChildren(line.slice(0,match.index),el('strong',match[0]),line.slice(match.index+match[0].length));
    b.setAttribute('aria-label',label);
   }
   b.dataset.choice=JSON.stringify(t.kind==='tri'?[value]:value);row.append(b);
  }
  controls.append(row);return controls;
 }else if(t.kind==='lab'){
  controls.append(classesRow(t.entry.classes));
  if(t.phase===2){
   const pick=t.entry.tokens.findIndex(x=>x.c==='v'), noun=t.entry.tokens.findIndex((x,i)=>i>pick&&x.c==='n');
   const line=el('div','','inline-phrase'), slots=[];
   t.entry.tokens.forEach((tok,i)=>{
    if(i!==pick&&i!==noun){line.append(el('span',tok.text));return;}
    const field=el('input');field.setAttribute('aria-label',title(tok.c)+' à compléter');
    field.placeholder=title(tok.c);line.append(field);slots.push([i,field]);
   });
   controls.append(line,el('p','Mots disponibles · '+shuffle(slots.map(([i])=>t.entry.tokens[i].text)).join(' · ')));
   getter=()=>slots.every(([,field])=>field.value.trim())?serialize(t.entry.tokens.map((tok,i)=>({text:slots.find(x=>x[0]===i)?.[1].value??tok.text}))):null;
  }else {
   if(t.phase<2){
    const words=t.entry.tokens.map(x=>x.text);
    if(t.phase===1){
     if(t.entry.alternate)for(const [i,tok] of t.entry.alternate.entries())if(tok.text!==t.entry.tokens[i].text)words.push(tok.text);
     words.push('vraiment','partent');
    }
    getter=wordButtons(controls,words);
   }else {
    const input=editor(controls,'Ta phrase complète…');
    getter=()=>input.value.trim()||null;
   }
  }
 }else{
  const e=t.entry;
  controls.append(el('p',e.before??e.bad.join(' ')+'.','sentence'));
  const input=t.entry.wordAnswer?el('input','','short-answer'):editor(controls,'Réécris la phrase entière…');
  if(t.entry.wordAnswer){input.setAttribute('aria-label','Mot corrigé');input.placeholder='Le mot corrigé';controls.append(input);}
  getter=()=>input.value.trim()||null;
 }
 controls.append(button('Valider',()=>submit(getter())));
 return controls;
}
function help(host,t,onOpen){
 const details=el('details','','aids');details.append(el('summary','Explique-moi'));
 details.addEventListener('toggle',()=>{if(details.open)onOpen?.();});
 // Sorting and the two contexts use neutral procedures before the answer.
 const hints=t.kind==='tri'||t.kind==='single'?
  ['Cherche les mots voisins. Essaie de mettre un déterminant devant, de changer le temps ou de modifier le nombre.']:
  t.kind==='repair'&&t.entry.wordAnswer?['Relis les mots du groupe nominal, puis vérifie l’accord du verbe avec son sujet.']:t.kind==='repair'||t.kind==='transform'?[t.entry.rule]:t.classes.map(classHelp);
 for(const hint of hints)details.append(el('p',hint));
 host.append(details);return details;
}
function render(){
 const parent=run.list[run.i], blind=['ultime','diagnostic'].includes(run.mode);
 const steps=stepsFor(parent,blind), t=steps[run.sub];
 const p=shell(modeLabel(run.mode),blind?modeLabel(run.mode).toUpperCase():'NIVEAU '+level+' · '+levels[level-1][0]);
 progress(p,run.i,run.list.length,steps.length>1?run.sub+1:null,steps.length);
 p.append(el('p',t.prompt,'prompt'));
 let locked=false,controls,hints;
 const step=run.step??={last:'',attempts:0,locked:false};
 const remaining=el('p','Deux essais disponibles','counter');
 const feedback=el('div');feedback.setAttribute('role','status');
 const submit=(value,selectedTile)=>{
  if(locked)return;
  if(value===null||(t.kind==='hunt'&&!value.length)){
   feedback.replaceChildren(card('Réponse attendue','Fais ta sélection ou écris ta réponse.'));return;
  }
  const signature=JSON.stringify(t.kind==='hunt'?[...value].sort((a,b)=>a-b):typeof value==='string'?normalize(value):value);
  if(signature===step.last){
   if(selectedTile)selectedTile.classList.add('wrong');
   return;
  }
  const first=++step.attempts===1;step.last=signature;
  const result=evaluate(t,value);
  const isClassification=t.kind==='single'||t.kind==='tri'||t.kind==='hunt';
  note(state,isClassification?t:{...t,classes:[]},result,first&&!run.hint,{first});
  for(const issue of result.misses)run.newIssues.add(issue.key);
  if(!blind)remaining.textContent='';
  if(!blind&&!result.ok&&!result.manual&&first){
   remaining.textContent='Un essai disponible';selectedTile?.classList.add('wrong');
   if(t.kind==='hunt')for(const tile of controls.querySelectorAll('button.word')){
    const i=Number(tile.dataset.word);
    tile.classList.toggle('wrong',result.wrong.includes(i));
    tile.classList.toggle('good',value.includes(i)&&!result.wrong.includes(i));
   }
   feedback.replaceChildren(card('À vérifier',result.detail,'wrong'));
   step.retry=result.detail;remember();return;
  }
  step.locked=true;run.stepRecords.push({t,result,value,autonomous:result.ok&&first&&!run.hint,retried:!first});
  remember();reveal(result,selectedTile);
 };
 function reveal(result,selectedTile){
  locked=true;remaining.textContent='';
  if(hints)hints.hidden=true;
  if(blind)controls.replaceChildren();
  else {
   if(result.ok)controls.classList.add('correct-context');
   for(const control of controls.querySelectorAll('button,input,textarea')){
    control.disabled=true;
    if(['Valider','Annuler le dernier','Tout effacer'].includes(control.textContent))control.hidden=true;
   }
   if(selectedTile)selectedTile.classList.add(result.ok?'good':'wrong');
   if(t.kind==='hunt')for(const tile of controls.querySelectorAll('button.word')){
    tile.classList.remove('wrong');tile.classList.toggle('good',t.expected.includes(Number(tile.dataset.word)));
   }
  }
  const main=blind?card('','Réponse enregistrée.'):result.manual?card('Autocorrection guidée',result.detail):result.ok?card('✓ Bien joué !',result.detail,'good'):card('À retenir',result.explanation??result.detail,'wrong');
  feedback.replaceChildren(main);
  if(!blind&&!result.ok&&!result.manual)feedback.append(card('Réponse attendue',result.text));
  if(result.manual&&!blind)feedback.append(card('Exemple possible',result.text),el('p','Suis-je l’ordre demandé ? Les mots s’accordent-ils dans le groupe nominal ? Le verbe s’accorde-t-il avec son sujet ? Tu peux aussi demander une validation à l’enseignant.'));
  const next=button(run.sub===steps.length-1&&run.i===run.list.length-1&&!(parent.kind==='cam'&&!blind)?'Voir mon bilan':'Continuer',()=>{
   if(run.sub<steps.length-1){run.sub++;run.hint=false;run.step=null;remember();render();return;}
   const evaluated=run.stepRecords;
   const result={ok:evaluated.every(x=>x.result.ok),manual:evaluated.some(x=>x.result.manual),misses:evaluated.flatMap(x=>x.result.misses),text:evaluated.map(x=>x.result.text).join(' · '),detail:evaluated.map(x=>x.result.detail).join(' ')};
   run.records.push({t:parent,result,steps:evaluated,autonomous:evaluated.every(x=>x.autonomous),retried:evaluated.some(x=>x.retried)});
   if(parent.kind==='cam'&&!blind){run.showSummary=true;remember();camSummary(parent);}else advance();
  });
  feedback.append(next);next.focus();
 }
 controls=taskUI(p,t,submit,{blind});
 if(!blind&&!(t.kind==='lab'&&t.phase===3))p.append(remaining);
 p.append(feedback);if(!blind)hints=help(p,t,()=>{if(run){run.hint=true;remember();}});
 if(step.locked){
  const {result,value}=run.stepRecords.at(-1);
  const tile=[...controls.querySelectorAll('.option')].find(b=>b.dataset.choice===JSON.stringify(value));
  reveal(result,tile);
  if(!blind&&typeof value==='string'&&!tile)feedback.prepend(card('Ta réponse',value));
 }
 else if(step.retry){remaining.textContent='Un essai disponible';feedback.replaceChildren(card('À vérifier',step.retry,'wrong'));}

}
function camSummary(t){
 const p=shell('Deux phrases, deux classes','CAMÉLÉON GRAMMATICAL');
 progress(p,run.i,run.list.length);
 for(const [i,line] of t.pair.lines.entries()){
  const row=card('',line);row.append(badge(t.pair.classes[i]));p.append(row);
 }
 p.append(el('p','Un même mot peut changer de classe grammaticale selon son utilisation dans la phrase.'));
 p.append(button(run.i===run.list.length-1?'Voir mon bilan':'Mot suivant',advance));
}
function advance(){
 run.i++;run.sub=0;run.stepRecords=[];run.hint=false;run.step=null;run.showSummary=false;
 if(run.i===run.list.length)finish();else{remember();render();}
}
function finish(){
 const done=run;if(!done)return;run=null;state.activeRun=null;state.sessions++;
 if(done.mode==='diagnostic')state.diagnostic=diagnosis(done.records);
 persist();
 const graded=done.records.filter(r=>!r.result.manual);
 const score=graded.filter(r=>r.autonomous).length;
 const corrected=graded.filter(r=>r.result.ok&&r.retried).length;
 const assisted=graded.filter(r=>r.result.ok&&!r.retried&&!r.autonomous).length;
 const failed=graded.filter(r=>!r.result.ok).length;
 const p=shell(done.mode==='diagnostic'?'Ton profil':done.mode==='ultime'?'Épreuve terminée !':'Mission accomplie !');
 const label=graded.length?score+' / '+graded.length+' réussites autonomes':'Productions à relire';
 const hero=el('div','','victory result-banner');
 if(done.mode!=='diagnostic'){
  hero.append(photo('victoire','result-art'),icon('cup'),el('p',done.mode==='ultime'?'MODE ULTIME':'MISSION ACCOMPLIE !','result-kicker'));
 }
 hero.append(el('strong',label,'result-score'));
 if(done.mode!=='diagnostic'){
  hero.append(el('p',corrected+' après correction · '+failed+' non réussie'+(failed===1?'':'s')+(assisted?' · '+assisted+' avec aide':'')));
 }
 p.append(hero);
 if(done.mode==='diagnostic'){
  for(const c of keys){
   const x=state.diagnostic[c],row=card('',x.status+' · '+x.correct+' sur '+x.count);
   row.prepend(badge(c));p.append(row);
  }
  const priorities=keys.filter(c=>state.diagnostic[c].correct<2&&state.diagnostic[c].count>=2);
  if(priorities.length)p.append(button('Commencer mon parcours conseillé',()=>{
   const first=priorities[0];level=levels.findIndex(([,g])=>g.includes(first))+1;selected=[first];start('tri');
  }));
 }else{
  const classes=[...new Set(done.records.flatMap(r=>r.t.classes))];
  p.append(el('h3','Classes travaillées'),classesRow(classes));

 }
 if(['ultime','diagnostic'].includes(done.mode))for(const {t,result} of graded){
  const text=t.s?.text??t.items?.map(x=>x.s.text).join(' / ')??t.pair?.lines.join(' / ')??t.entry?.before??t.entry?.bad?.join(' ')??t.prompt;
  const row=card(result.ok?'✓ Réussite':'À retravailler',text,result.ok?'good':'wrong');
  row.append(el('p',result.detail),el('p','Réponse attendue · '+result.text));
  if(result.misses.length)row.append(el('p','À travailler · '+result.misses.map(concern).join(' · ')));
  p.append(row);
 }
 const current=pending().filter(issue=>done.newIssues.has(issue.key));
 const earlier=pending().filter(issue=>done.earlier.has(issue.key)&&!done.newIssues.has(issue.key));
 if(current.length)p.append(card('À retravailler après cette session',[...new Set(current.map(concern))].join(' · ')));
 if(earlier.length)p.append(card('Un défi à relever','Activités précédentes · '+[...new Set(earlier.map(concern))].join(' · ')));
 const nextLevel=level<6&&done.mode!=='diagnostic';
 p.append(actionCard(nextLevel?'Niveau suivant':'Choisir un nouveau défi',nextLevel?'Prêt pour un nouveau défi ?':'Découvre une autre activité.','rocket',()=>{
  if(nextLevel){level++;setup(done.mode,progressive);}else home();
 },{style:'gold',wide:true}));
 const grid=el('div','','action-grid');
 grid.append(actionCard('Rejouer','','reload',()=>start(done.mode),{style:'night'}),
  actionCard('Ma revanche',pending().length?'':'Aucune difficulté enregistrée','target',startReview,{style:'teal',disabled:!pending().length}),
  actionCard('Mes progrès','','chart',dashboard),actionCard('Autre activité','','grid',home));
 p.append(grid,link('Retour à la bibliothèque',library),el('p',motto,'motto'));
}
function startReview(){
 if(!pending().length)return;
 run=null;recovery={items:pending(),i:0,phase:0,seen:[],plan:null};renderReview();
}
function renderReview(){
 const {i,phase,items}=recovery,problem=items[i];
 const x=recovery.plan??=practice(problem,phase,recovery.seen);
 if(!x.t){
  recovery=null;
  const p=shell('Ma revanche');p.append(card('Exercice indisponible','Cette difficulté reste enregistrée.'),button('Retour aux activités',home));return;
 }
 const p=shell(['Je comprends','Je m’entraîne','Je vérifie'][phase],'MA REVANCHE');
 progress(p,i,items.length);p.append(el('p',concern(problem),'prompt'));
 const nextPhase=n=>{recovery.seen.push(x.origin);recovery.phase=n;recovery.plan=null;renderReview();};
 if(phase===0){
  p.append(card('À retenir',x.explanation));
  if(x.t.items){const item=x.t.items[0];p.append(highlighted(item.s,item.index),badge(item.c));}
  p.append(button('Continuer',()=>nextPhase(1)));return;
 }
 p.append(el('p',x.t.prompt));
 const feedback=el('div');feedback.setAttribute('role','status');
 let submitted='',attempts=0;
 const counter=el('p',phase===1?'Deux essais disponibles':'Un essai disponible','counter');
 const controls=taskUI(p,x.t,(value,selectedTile)=>{
  if(value===null){feedback.replaceChildren(card('Réponse attendue','Choisis ou écris ta réponse.'));return;}
  const signature=JSON.stringify(value);
  if(signature===submitted){selectedTile?.classList.add('wrong');return;}
  submitted=signature;attempts++;counter.textContent=attempts===1&&phase===1?'Un essai disponible':'';
  const result=evaluate(x.t,value);
  if(!result.ok){
   selectedTile?.classList.add('wrong');
   feedback.replaceChildren(card('À vérifier',result.detail,'wrong'));
   if(phase===2||attempts===2){
    for(const control of controls.querySelectorAll('button,input,textarea'))control.disabled=true;
    feedback.append(card('Réponse attendue',result.text),button('Reprendre l’explication',()=>nextPhase(0)));
   }
   return;
  }
  controls.classList.add('correct-context');
  for(const input of controls.querySelectorAll('button,input,textarea')){input.disabled=true;if(['Valider','Annuler le dernier','Tout effacer'].includes(input.textContent))input.hidden=true;}
  selectedTile?.classList.add('good');
  feedback.replaceChildren(card('✓ Bien joué !',result.detail,'good'));
  if(phase===2){
   note(state,['single','tri','hunt'].includes(x.t.kind)?x.t:{...x.t,classes:[]},result,true);
   delete state.pending[problem.key];persist();
  }
  feedback.append(button('Continuer',()=>phase===1?nextPhase(2):advanceReview()));
 },{blind:phase===2});
 p.append(counter,feedback);if(phase===1)help(p,x.t);
}
function advanceReview(){
 recovery.i++;recovery.phase=0;recovery.seen=[];recovery.plan=null;
 if(recovery.i<recovery.items.length){renderReview();return;}
 const n=recovery.items.length;recovery=null;
 const p=shell('Revanche réussie !');
 p.append(el('p',n+' difficulté'+(n===1?' retravaillée':'s retravaillées')+' en autonomie.'));
 actions(p,[['Mes progrès',dashboard],['Choisir une autre activité',home]]);
}
const direct=params.get('activite');
if(!state.activeRun&&modes.some(m=>m[0]===direct))setup(direct);else home();
