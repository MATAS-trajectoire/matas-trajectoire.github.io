import {motto,grammar,levels,modes,counts,serialize} from './bank.mjs';
import {keys,title,normalize,shuffle,classHelp,issue,evaluate,session,candidates} from './engine.mjs?v=2';
import {load,save,note,summary,diagnosis,concern} from './progress.mjs';
import {practice} from './review.mjs';

const root=document.querySelector('#app'), params=new URLSearchParams(location.search);
const storage=params.has('validation')?sessionStorage:localStorage;
const state=load(storage), persist=()=>save(storage,state);
const library='../../index.html';
let run=null,recovery=null,level=Number(params.get('niveau'))||1,selected=[];
if(!Number.isInteger(level)||level<1||level>6)level=1;
const el=(tag,text='',cls='')=>{
 const n=document.createElement(tag);n.className=cls;
 if(text)n.textContent=text;
 return n;
};
function button(text,action,cls='primary'){
 const b=el('button',text,cls);b.type='button';b.addEventListener('click',action);return b;
}
function link(text,href){const a=el('a',text);a.href=href;return a;}
function photo(file,cls=''){const n=el('img','',cls);n.src='images/'+file+'.webp';n.alt='';return n;}
const pending=()=>Object.values(state.pending);
const allowed=()=>[...levels[level-1][1]];
const modeLabel=id=>modes.find(x=>x[0]===id)?.[1]??({diagnostic:'Diagnostic',ultime:'Mode ultime'})[id];
function shell(title,badge='FRANÇAIS · S-COOL'){
 root.replaceChildren();
 const nav=el('nav');
 nav.append(link('Retour à la bibliothèque',library),button('Les maîtres des mots',()=>{
  if((run||recovery)&&!confirm('Quitter cette session ?'))return;
  home();
 },'quiet'));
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
 run=recovery=null;
 const p=shell('Choisis ton activité');
 const grid=el('div','','mode-grid');
 for(const [id,label,description] of modes){
  const tile=el('article','','mode-card');
  const a=link(label,'?activite='+id);
  a.addEventListener('click',event=>{event.preventDefault();setup(id);});
  tile.append(photo(id),el('h3'),el('p',description));tile.querySelector('h3').append(a);
  grid.append(tile);
 }
 p.append(grid);
 const row=el('div','','commands');
 const review=button('Ma revanche',startReview,'secondary');review.disabled=!pending().length;
 row.append(button('Parcours progressif',()=>setup('chasseur')),button('Diagnostic facultatif',()=>start('diagnostic'),'secondary'),
  button('Mes progrès',dashboard,'secondary'),button('Aide-mémoire',reference,'secondary'),review,button('Mode ultime',()=>setup('ultime'),'dark'));
 p.append(row,el('p',motto,'motto'));
}
function setup(id){
 run=recovery=null;
 const p=shell(modeLabel(id));
 const label=el('label','Niveau');label.htmlFor='level';
 const select=el('select');select.id='level';
 levels.forEach(([name],i)=>{
  const option=el('option',(i+1)+' · '+name);option.value=i+1;option.selected=i+1===level;select.append(option);
 });
 select.addEventListener('change',()=>{
  level=Number(select.value);selected=selected.filter(c=>allowed().includes(c));setup(id);
 });
 const set=el('fieldset','','filters');set.append(el('legend','Classes à travailler'),el('p','Sans sélection, toutes les classes disponibles pour ce niveau sont incluses.'));
 for(const c of allowed()){
  const row=el('label');const input=el('input');input.type='checkbox';input.checked=selected.includes(c);
  input.addEventListener('change',()=>{
   selected=input.checked?[...selected,c]:selected.filter(x=>x!==c);status();
  });
  row.append(input,badge(c));set.append(row);
 }
 const message=el('p');
 const go=button(id==='ultime'?'Démarrer le Mode ultime':'Commencer',()=>start(id));
 const status=()=>{
  const options=id==='ultime'?session(id,level,selected):candidates(id,level,selected);
  go.disabled=!options.length;
  message.textContent=go.disabled?'Ce niveau ne propose pas d’exercice pour cette sélection. Essaie un autre niveau ou une autre classe.':id==='ultime'?(selected.length?'Épreuve ciblée.':'Épreuve générale au niveau choisi.')+' Le bilan arrive à la fin.':'';
 };
 p.append(label,select,set,message,go);
 if(id==='ultime')p.append(button('Mode ultime général',()=>{level=6;selected=[];start('ultime');},'dark'));
 status();
}
function progress(host,i,total){
 const bar=el('div','','segments');bar.setAttribute('aria-hidden','true');
 for(let j=0;j<total;j++)bar.append(el('span','',j<i?'done':j===i?'current':''));
 host.append(el('p','Question '+(i+1)+' sur '+total,'counter'),bar);
}
function start(mode){
 const list=session(mode,level,selected);
 if(!list.length)return;
 run={mode,list,i:0,records:[],errors:0,first:true,hint:false};
 recovery=null;render();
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
function choose(host,options,onSelect){
 const row=el('div','','option-row');
 for(const [value,label] of options){
  const tile=button(label,()=>{
   for(const x of row.children)x.setAttribute('aria-pressed','false');
   tile.setAttribute('aria-pressed','true');onSelect(value);
  },'option');
  tile.setAttribute('aria-pressed','false');row.append(tile);
 }
 host.append(row);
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
function wordButtons(host,words,get,set){
 const tiles=el('div','','tokens');
 for(const word of shuffle(words)){
  const b=button(word,()=>{set([get(),word].filter(Boolean).join(' '));b.disabled=true;},'tile');
  tiles.append(b);
 }
 host.append(tiles,button('Effacer',()=>{set('');for(const b of tiles.children)b.disabled=false;},'quiet'));
}
function taskUI(host,t,submit,{blind=false,onSubError=()=>{}}={}){
 const controls=el('div','','exercise');
 controls.dataset.task=t.id;controls.dataset.kind=t.kind;
 host.append(controls);
 let getter;
 if(t.kind==='hunt'){
  const picked=new Set();if(t.count&&!blind)controls.append(el('p',t.count+' mot'+(t.count>1?'s':'')+' à trouver.'));
  const wordline=buildWordLine(t.s,picked);controls.append(wordline);getter=()=>[...picked];
 }else if(t.kind==='tri'){
  const picked=[];
  t.items.forEach((x,i)=>{
   controls.append(highlighted(x.s,x.index));
   choose(controls,optionsFor(t.choices),c=>{picked[i]=c;});
  });getter=()=>t.items.every((_,i)=>picked[i])?picked:null;
 }else if(t.kind==='cam'){
  const picked=[];
  for(const [i,{line}] of t.lines.entries()){
   const p=el('p','','sentence'), re=new RegExp('(?<![\\p{L}])'+t.pair.word+'(?![\\p{L}])','iu');
   const found=line.match(re);
   if(found)p.append(line.slice(0,found.index),el('strong',found[0],'highlight'),line.slice(found.index+found[0].length));
   else p.textContent=line;
   controls.append(p);choose(controls,optionsFor(t.choices),c=>{picked[i]=c;});
  }
  if(t.just)choose(controls,t.manipulations.map(x=>[x,x]),x=>{picked[2]=x;});
  getter=()=>picked[0]&&picked[1]&&(!t.just||picked[2])?picked:null;
 }else if(t.kind==='odd'){
  const values={word:null,common:null};
  const row=el('div','','option-row');
  for(const x of shuffle(t.entry.items)){
   const b=button(x.line===x.word?x.word:x.word+' · '+x.line,()=>{
    for(const btn of row.children)btn.setAttribute('aria-pressed','false');
    b.setAttribute('aria-pressed','true');values.word=x.word;
   },'option');
   b.setAttribute('aria-pressed','false');row.append(b);
  }
  controls.append(row,el('p','Quelle classe les trois autres mots ont-ils en commun ?'));
  choose(controls,optionsFor([...new Set([...t.classes,...allowed()])]),c=>{values.common=c;});
  getter=()=>values.word&&values.common?values:null;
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
   const input=editor(controls,t.phase===3?'Ta phrase complète…':'Ta construction…');
   if(t.phase<2){
    input.readOnly=true;
    const words=t.entry.tokens.map(x=>x.text);
    if(t.phase===1){
     if(t.entry.alternate)for(const [i,tok] of t.entry.alternate.entries())if(tok.text!==t.entry.tokens[i].text)words.push(tok.text);
     words.push('vraiment','partent');
    }
    wordButtons(controls,words,()=>input.value,v=>{input.value=v;});
   }
   getter=()=>input.value.trim()||null;
  }
 }else{
  const e=t.entry;
  if(t.kind==='transform'||e.transform||blind){
   controls.append(el('p',e.before??e.bad.join(' ')+'.','sentence'));
   const input=editor(controls,'Réécris la phrase entière…');getter=()=>input.value.trim()||null;
  }else{
   let word=null,cls=null;
   const wrong=e.bad.findIndex((x,i)=>x!==e.correct[i]);
   choose(controls,e.bad.map((x,i)=>[i,x]),i=>{word=i;});
   const prompt=el('p','Quelle est la classe du mot à modifier ?');
   controls.append(prompt);choose(controls,optionsFor(allowed().includes(e.focus)?allowed():keys),c=>{cls=c;});
   const feedback=el('p');feedback.setAttribute('role','status');
   const observe=button('Vérifier mon analyse',()=>{
    if(word===null||!cls){feedback.textContent='Choisis un mot et une classe.';return;}
    if(word!==wrong||cls!==e.focus){
     feedback.textContent=word!==wrong?'Relis la phrase en comparant le sujet, le verbe et le groupe nominal.':'Le mot est repéré. Vérifie sa classe.';
     feedback.className='bubble wrong';
     onSubError(word===wrong?issue(e.focus,cls):issue(e.focus,null,'accord','repérage'));return;
    }
    controls.replaceChildren(el('p','✓ Mot repéré : '+e.bad[wrong]+' · '+title(e.focus)+'.','bubble good'),el('p',e.bad.join(' ')+'.','sentence'));
    const input=editor(controls,'Réécris la phrase entière…');
    controls.append(button('Valider',()=>submit(input.value.trim()||null)));
   });
   controls.append(observe,feedback);
   return controls;
  }
 }
 controls.append(button('Valider',()=>submit(getter())));
 return controls;
}
function help(host,t,onOpen){
 const details=el('details','','aids');details.append(el('summary','Explique-moi'));
 details.addEventListener('toggle',()=>{if(details.open)onOpen?.();});
 // Sorting and the two contexts use neutral procedures before the answer.
 const hints=t.kind==='tri'||t.kind==='cam'||t.kind==='odd'?
  ['Cherche les mots voisins. Essaie de mettre un déterminant devant, de changer le temps ou de modifier le nombre.']:
  t.kind==='repair'||t.kind==='transform'?[t.entry.rule]:t.classes.map(classHelp);
 for(const hint of hints)details.append(el('p',hint));
 host.append(details);return details;
}
function render(){
 const t=run.list[run.i], blind=['ultime','diagnostic'].includes(run.mode);
 const p=shell(modeLabel(run.mode),blind?modeLabel(run.mode).toUpperCase():'NIVEAU '+level+' · '+levels[level-1][0]);
 progress(p,run.i,run.list.length);p.append(el('p',blind&&t.kind==='repair'&&!t.entry.transform?'Réécris la phrase en corrigeant l’accord.':t.prompt,'prompt'));
 let locked=false,controls,hints;
 const feedback=el('div');feedback.setAttribute('role','status');
 const subError=problem=>{
  run.errors++;run.first=false;
  note(state,t,{ok:false,misses:[problem]},false);persist();
 };
 const submit=value=>{
  if(locked)return;
  if(value===null||(t.kind==='hunt'&&!value.length)){
   feedback.replaceChildren(card('Réponse attendue','Fais ta sélection ou écris ta réponse.'));return;
  }
  const result=evaluate(t,value);
  note(state,t,result,run.first&&!run.hint);persist();
  if(!blind&&!result.ok&&!result.manual){
   run.errors++;run.first=false;
   if(t.kind==='hunt'){
    for(const tile of controls.querySelectorAll('button.word')){
     const i=Number(tile.dataset.word);
     tile.classList.toggle('wrong',result.wrong.includes(i));
     tile.classList.toggle('good',value.includes(i)&&!result.wrong.includes(i));
    }
   }
   feedback.replaceChildren(card('À vérifier',result.detail,'wrong'));
   if(t.kind==='hunt'&&result.missing.length){
    const reveal=el('details');
    reveal.append(el('summary','Voir les mots oubliés'),el('p',result.missing.map(i=>t.s.tokens[i].text).join(' · ')));
    feedback.append(reveal);
   }
   return;
  }
  locked=true;run.records.push({t,result,value});
  if(blind&&!result.ok)run.errors++;
  controls.replaceChildren();if(hints)hints.hidden=true;
  const main=blind?card('','Réponse enregistrée.'):result.manual?card('Autocorrection guidée',result.detail):card('✓ Bien joué !',result.detail,'good');
  feedback.replaceChildren(main);
  if(!blind){
   if(result.text)feedback.append(card(result.manual?'Exemple possible':'Vérification',result.text));
   if(result.manual)feedback.append(card('Ta phrase',value),el('p','Suis-je l’ordre demandé ? Les mots s’accordent-ils dans chaque groupe nominal ? Le verbe s’accorde-t-il avec son sujet ? Tu peux aussi demander une validation à l’enseignant.'));
   feedback.append(classesRow(t.classes));
  }
  const next=button(run.i===run.list.length-1?'Voir mon bilan':'Continuer',()=>{
   run.i++;run.first=true;run.hint=false;
   if(run.i===run.list.length)finish();else render();
  });
  feedback.append(next);next.focus();
 };
 controls=taskUI(p,t,submit,{blind,onSubError:subError});
 p.append(feedback);if(!blind)hints=help(p,t,()=>{if(run)run.hint=true;});
}
function finish(){
 const done=run;run=null;state.sessions++;
 if(done.mode==='diagnostic')state.diagnostic=diagnosis(done.records);
 persist();
 const graded=done.records.filter(r=>!r.result.manual);
 const score=graded.filter(r=>r.result.ok).length;
 const p=shell(done.mode==='diagnostic'?'Ton profil':done.mode==='ultime'?'Épreuve terminée !':'Mission accomplie !');
 const label=graded.length?score+' / '+graded.length+' réponses réussies':'Productions à relire';
 const hero=el('div','','victory');hero.append(el('strong',label));p.append(hero);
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
  if(done.mode!=='ultime')p.append(el('p',done.errors+' tentative'+(done.errors===1?' corrigée':'s corrigées')+'. Les progrès autonomes sont visibles dans Mes progrès.'));
 }
 if(['ultime','diagnostic'].includes(done.mode))for(const {t,result} of graded){
  const text=t.s?.text??t.items?.map(x=>x.s.text).join(' / ')??t.pair?.lines.join(' / ')??t.entry?.before??t.entry?.bad?.join(' ')??t.prompt;
  const row=card(result.ok?'✓ Réussite':'À retravailler',text,result.ok?'good':'wrong');
  row.append(el('p',result.detail),el('p','Réponse attendue · '+result.text));
  if(result.misses.length)row.append(el('p','À travailler · '+result.misses.map(concern).join(' · ')));
  p.append(row);
 }
 const choices=[['Rejouer',()=>start(done.mode)],['Choisir une autre activité',home],['Mes progrès',dashboard]];
 if(level<6&&done.mode!=='diagnostic')choices.splice(1,0,['Passer au niveau suivant',()=>{level++;setup(done.mode);}]);
 if(pending().length){
  p.append(el('h3','Difficultés à retravailler'),el('p',[...new Set(pending().map(concern))].join(' · ')));
  choices.push(['Ma revanche',startReview]);
 }
 actions(p,choices);p.append(el('p',motto,'motto'));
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
 const nextPhase=n=>{recovery.seen.push(x.t.id);recovery.phase=n;recovery.plan=null;renderReview();};
 if(phase===0){
  p.append(card('À retenir',x.explanation));
  if(x.t.items){const item=x.t.items[0];p.append(highlighted(item.s,item.index),badge(item.c));}
  p.append(button('Continuer',()=>nextPhase(1)));return;
 }
 p.append(el('p',x.t.prompt));
 const feedback=el('div');feedback.setAttribute('role','status');
 const controls=taskUI(p,x.t,value=>{
  if(value===null){feedback.replaceChildren(card('Réponse attendue','Choisis ou écris ta réponse.'));return;}
  const result=evaluate(x.t,value);
  if(!result.ok){
   feedback.replaceChildren(card('À vérifier',result.detail,'wrong'));
   if(phase===2){controls.replaceChildren();feedback.append(button('Reprendre l’explication',()=>nextPhase(0)));}
   return;
  }
  controls.replaceChildren();feedback.replaceChildren(card('✓ Bien joué !',result.detail,'good'));
  if(phase===2){
   note(state,x.t,result,true);
   delete state.pending[problem.key];persist();
  }
  feedback.append(button('Continuer',()=>phase===1?nextPhase(2):advanceReview()));
 },{blind:phase===2});
 p.append(feedback);if(phase===1)help(p,x.t);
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
if(modes.some(m=>m[0]===direct))setup(direct);else home();
