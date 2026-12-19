import {cases,image,motto,reply,skills,task,titles} from './content.mjs';
import {assess,labels,explain,norm} from './check.mjs';
import {read,save,shuffle,nextCase,record,resolve} from './state.mjs';
import {practice} from './review.mjs';

const app=document.querySelector('#app');
const validation=new URLSearchParams(window.location?.search??'').has('validation');
const storage=validation?sessionStorage:localStorage;
const state=read(storage);
const persist=()=>save(storage,state);
const library='../../../index.html';
let run=null;
let review=null;
const el=(tag,text='',className='')=>{
 const node=document.createElement(tag);
 node.className=className;
 if(text)node.textContent=text;
 return node;
};
function button(text,action,style='primary'){
 const b=el('button',text,style);
 b.type='button';
 b.addEventListener('click',action);
 return b;
}
function picture(key,cls=''){
 const img=el('img','',cls);
 img.src=image(key);img.alt='';
 return img;
}
function link(text,href,action){
 const a=el('a',text);
 a.href=href;
 if(action)a.addEventListener('click',action);
 return a;
}
function warn(){return confirm('Quitter cette activité ?');}
function remember(){state.activeRun=run;persist();}
function reviewing(){return Object.keys(state.pending).length>0;}
function progress(host,total,current){
 const bar=el('div','','segments');
 bar.setAttribute('aria-hidden','true');
 host.append(el('p','Étape '+(current+1)+' sur '+total,'step-count'));
 for(let i=0;i<total;i++)bar.append(el('span','',i<current?'done':i===current?'current':''));
 host.append(bar);
}
function shell(title,tag=''){
 app.replaceChildren();
 app.dataset.mode=tag==='MODE ULTIME'?'ultimate':'';
 const nav=el('nav');
 nav.append(link('Retour à la bibliothèque',library,event=>{
  if(!review)return;
  if(!warn()){event.preventDefault();return;}
  run=review=null;
 }));
 if(run)nav.append(button('Enregistrer et quitter',home,'quiet'),
  button(tag==='MODE ULTIME'?'Quitter l’épreuve':'Quitter la mission',()=>{
   if(confirm('Abandonner cette partie en cours ?')){state.activeRun=null;persist();home();}
  },'quiet'));
 else if(review)nav.append(button('Quitter la revanche',()=>{if(warn())home();},'quiet'));
 const header=el('header','','mast');
 header.append(el('p',tag||motto),el('h1','Le club mystère'));
 const panel=el('section','','panel');
 const heading=el('h2',title);heading.tabIndex=-1;
 panel.append(heading);
 app.append(nav,header,panel);
 heading.focus({preventScroll:true});
 return panel;
}
window.addEventListener('beforeunload',event=>{
 if(review){event.preventDefault();event.returnValue='';}
});
function portraits(c,club){
 const row=el('div','','people');
 for(const person of [c.person,c.partner].filter(Boolean)){
  const card=el('div','','portrait');
  card.append(picture(person.id),el('strong',person.name));
  row.append(card);
 }
 if(club){
  const card=el('div','','portrait');
  card.append(picture(club.id),el('strong',club.label));
  row.append(card);
 }
 return row;
}
function home(){
 run=review=null;
 const p=shell('À toi de mener l’enquête !');
 const hero=picture('fete','hero');hero.alt='La fête des clubs à l’école';
 p.prepend(hero);
 const steps=el('ol','','steps');
 for(const text of ['Observe · Découvre le loisir.','Interroge · Pose deux questions en anglais.','Trouve le club · Choisis le club et explique ton choix.'])steps.append(el('li',text));
 if(state.activeRun){
  p.append(button('Reprendre',()=>{run=state.activeRun;run.c=cases[run.index];render();}),
   button('Abandonner la partie',()=>{if(confirm('Abandonner cette partie en cours ?')){state.activeRun=null;persist();home();}},'quiet'));
 }
 p.append(steps,button('Commencer la mission',()=>start('story')),el('p','L’enquête te guide à travers cinq étapes.'));
 const rb=button('Ma revanche',beginReview,'secondary');
 rb.disabled=!reviewing();
 p.append(rb,el('p',rb.disabled?'Ce mode s’ouvrira si une difficulté est repérée.':'Retravaille les difficultés repérées dans tes réponses.'),button('Mode ultime',()=>start('ultimate'),'dark'),el('p','Mène l’enquête en autonomie et découvre ton bilan à la fin.'));
}
function start(mode){
 if(state.activeRun&&!confirm('Abandonner la partie enregistrée et commencer une nouvelle partie ?'))return;
 const index=nextCase(state,cases.length);persist();
 run={mode,index,c:cases[index],i:0,records:[],errors:0,chosen:null,locked:false};
 review=null;remember();render();
}
function bubble(title,text,style=''){
 const d=el('div','','bubble '+style);
 const body=el('p',text);
 if(/^(Yes|No|Great|Well|Thank|Do|Does)\b/.test(text))body.lang='en';
 d.append(el('strong',title),body);
 return d;
}
function aid(t){
 const box=el('div','','aids');
 const gram=el('details');gram.append(el('summary','Explique-moi'));
 const duo=!!t.c.partner;
 const line=el('p','','grammar');
 const pieces=t.i===0?['Sujet','verbe + -s']:t.i===4?[duo?'They':t.c.person.name,duo?'like':'likes','activité en -ing']:[duo?'Do':'Does',duo?'they':t.c.person.name,'like','activité en -ing','?'];
 for(const piece of pieces)line.append(el('span',piece));
 gram.append(line);box.append(gram);
 if(t.i===2||t.i===4){
  const words=el('details');words.append(el('summary','Aide-moi avec les mots'),el('p',t.club.fr+' → '+t.club.activities[0]));box.append(words);
 }
 return box;
}
function field(host,submit,{short=false,tokens=[],end=false}={}){
 const form=el('form');
 const input=el(short?'input':'textarea');
 input.lang='en';input.autocomplete='off';input.spellcheck=false;
 input.setAttribute('autocapitalize','off');
 input.setAttribute('autocorrect','off');
 input.setAttribute('aria-label','Ta réponse en anglais');
 if(tokens.length){input.placeholder='Construis ta question ici…';input.readOnly=true;}
 form.append(input);
 const tiles=el('div','','tokens'), commands=el('div','','commands');
 for(const token of tokens)tiles.append(button(token,event=>{
  input.value+=token==='?'?'?':(input.value?' ':'')+token;
  event.currentTarget.disabled=true;
 },'tile'));
 if(tokens.length){
  form.append(tiles);
  commands.append(button('Effacer',()=>{input.value='';for(const b of tiles.children)b.disabled=false;},'quiet'));
 }
 const validate=el('button',end?'Terminer l’enquête':'Valider','primary');
 validate.type='submit';commands.append(validate);
 form.append(commands);
 form.addEventListener('submit',event=>{event.preventDefault();submit(input.value,null,form);});
 host.append(form);
 return input;
}
function choices(host,options,submit){
 const group=el('div','','choices');
 for(const option of options){
  const label=typeof option==='string'?option:option.label;
  const b=button(label,event=>submit(label,event.currentTarget,group),'option');
  if(typeof option!=='string'){b.prepend(picture(option.id));b.classList.add('club');}
  else b.lang='en';
  group.append(b);
 }
 host.append(group);
}
function render(){
 const {c,i,mode}=run;
 const ultimate=mode==='ultimate';
 const t=task(c,i,run.chosen??c.target);
 const prompt=ultimate&&i===0?'Complète au présent simple.':t.prompt;
 const sentence=i===0?(ultimate?c.person.name+' ___ '+t.club.object+'. ('+t.club.base+')':c.person.name+' '+t.club.habit+'.'):'';
 const p=shell(titles[i],ultimate?'MODE ULTIME':'');
 progress(p,5,i);
 p.append(portraits(c,i===4?run.chosen:null));
 if(i===3)p.append(bubble('Les indices de l’accueil',reply(c,false)+' '+reply(c,true)));
 if(i===4&&!ultimate)p.append(el('p','Il te reste une dernière mission : explique ton choix en anglais.'));
 p.append(el('p',prompt,'prompt'));
 if(sentence)p.append(el('p',sentence,'sentence'));
 if(i===1&&!ultimate)p.append(el('p','Touche les mots dans le bon ordre.'));
 const controls=el('div'),feedback=el('div','','feedback');
 feedback.setAttribute('role','status');p.append(controls,feedback);
 const aids=!ultimate&&i!==3?aid(t):null;
 if(aids)p.append(aids);
 const submit=(value,selected,container)=>{
  if(run.locked)return;
  if(!value.trim()){
   feedback.replaceChildren(bubble('Réponse attendue','Écris ou choisis une réponse.'));
   return;
  }
  const result=assess(t,value);
  if(!ultimate&&!result.ok){
   if(!result.validEnglish){run.errors++;record(state,result.code,run.index);}
   if(container)for(const b of container.querySelectorAll('button'))b.classList.remove('wrong');
   selected?.classList.add('wrong');
   feedback.replaceChildren(bubble(result.validEnglish?'Formulation possible':'⚠ À vérifier',result.detail,'wrong'));
   run.retry={detail:result.detail,validEnglish:result.validEnglish};remember();
   return;
  }
  run.locked=true;
  if(i===3)run.chosen=c.clubs.find(club=>club.label===value);
  run.records.push({t,value,result,instruction:[prompt,sentence].filter(Boolean).join(' ')});
  remember();reveal(value,result);
 };
 function reveal(value,result){
  controls.replaceChildren();
  if(aids)aids.hidden=true;
  if(ultimate)feedback.replaceChildren(bubble('','Réponse enregistrée.'));
  else {
   feedback.replaceChildren(bubble(i===1||i===2?'✓ Ta question':'✓ Well done!',value,'good'));
   if(result.note)feedback.append(el('p',result.note));
  }
  if(i===1||i===2)feedback.append(bubble('La réponse de l’accueil',reply(c,i===2)));
  if(!ultimate&&i===0)feedback.append(bubble('Le carnet',c.person.name+' '+t.club.third+' '+t.club.object+' after school.'));
  if(!ultimate&&i===2)feedback.append(el('p','Tu as maintenant suffisamment d’indices pour choisir un club.'));
  if(!ultimate&&i===3)feedback.append(el('p','Great job! You’ve found the right club for '+c.names.replace(' et ',' and ')+'!'),el('p','Il te reste une dernière mission : explique ton choix en anglais.'));
  if(!ultimate&&i===4)feedback.append(bubble('Un message pour toi',thanks(c,run.chosen)));
  const next=button(i===4?'Voir mon bilan':'Continuer',()=>{
   if(i===4){summary();return;}
   run.i++;run.locked=false;run.retry=null;remember();render();
  });
  feedback.append(next);next.focus();
 }
 if(run.locked){const {value,result}=run.records.at(-1);reveal(value,result);return;}
 if(run.retry)feedback.replaceChildren(bubble(run.retry.validEnglish?'Formulation possible':'⚠ À vérifier',run.retry.detail,'wrong'));
 if(i===3)choices(controls,shuffle(c.clubs),submit);
 else if(i===0&&!ultimate)choices(controls,shuffle([t.model,c.person.name+' '+t.club.base+' '+t.club.object+'.',c.person.name+' does '+t.club.third+' '+t.club.object+'.']),submit);
 else field(controls,submit,{short:i===0,tokens:i===1&&!ultimate?shuffle([...t.model.slice(0,-1).split(' '),'?']):[],end:i===4&&!ultimate});
}
function thanks(c,club){
 return 'Thank you for your help! '+(c.partner?'We':'I')+' can join the '+club.label+' now!';
}
function actions(p,ultimate=false){
 if(reviewing())p.append(button('Prendre ma revanche',beginReview));
 p.append(button('Nouvelle enquête',()=>start('story'),'secondary'),button(ultimate?'Retenter le Mode ultime':'Mode ultime',()=>start('ultimate'),'dark'),link('Retour à la bibliothèque',library));
}
function answerCard(title,value,style,other){
 const card=bubble(title,'',style), line=card.lastElementChild;
 line.lang='en';
 const words=value.split(/\s+/), expected=other.split(/\s+/);
 let first=0,last=0;
 while(first<words.length&&first<expected.length&&norm(words[first])===norm(expected[first]))first++;
 while(last<words.length-first&&last<expected.length-first&&norm(words.at(-1-last))===norm(expected.at(-1-last)))last++;
 const middle=words.slice(first,words.length-last);
 line.append(words.slice(0,first).join(' '));
 if(middle.length)line.append(first?' ':'',el('mark',middle.join(' ')));
 if(last)line.append(' '+words.slice(-last).join(' '));
 return card;
}
function summary(){
 const attempt=run;if(!attempt)return;run=null;state.activeRun=null;
 const {c,mode,records,errors,chosen,index}=attempt, ultimate=mode==='ultimate';
 const score=records.filter(r=>r.result.ok).length;
 if(ultimate){
  for(const {result} of records)if(!result.ok&&!result.validEnglish)record(state,result.code,index);
  if(score===5)state.ultimate++;
 }else state.missions++;
 persist();
 const p=shell(ultimate?'Épreuve terminée !':'Great job, detective!',ultimate?'MODE ULTIME':'');
 const banner=el('div','','victory');
 banner.append(picture('victoire','hero'),el('strong',ultimate?score+' / 5':'MISSION COMPLETE!'));
 p.append(banner,portraits(c,chosen));
 if(ultimate){
  const bar=el('div','','segments results');
  bar.setAttribute('aria-label','Résultat : '+score+' bonnes réponses sur cinq');
  for(const {result} of records)bar.append(el('span',result.ok?'✓':'•',result.ok?'done':'needs-work'));
  p.append(bar,el('p',score===5?'Les cinq réponses sont justes !':score>=3?'Tu as déjà de bons réflexes. Voici les points à revoir.':'Chaque réponse te montre une prochaine étape pour progresser.'));
  for(const ok of [true,false]){
   const list=records.filter(r=>r.result.ok===ok);
   if(!list.length)continue;
   p.append(el('h3',ok?'Ce que tu as réussi':'Ce que tu peux améliorer'));
   for(const {t,value,result,instruction} of list){
    const card=bubble(ok?titles[t.i]:labels[result.code]??'Réponse à préciser',instruction);
    card.append(ok?bubble('Ta réponse',value,'good'):answerCard('Ta réponse',value,'wrong',t.model));
    if(!ok){
     if(result.parts.length)card.append(el('p',result.parts.join(' ')));
     card.append(answerCard('Réponse possible',t.model,'good',value),el('p',result.detail));
    }
    p.append(card);
   }
  }
 }else{
  p.append(el('p',thanks(c,chosen)),el('p','5 étapes terminées. '+(errors===0?'Aucune erreur !':errors===1?'1 erreur corrigée.':errors+' erreurs corrigées.')),el('h3','Compétences travaillées'));
  const list=el('ul');for(const skill of skills)list.append(el('li',skill));p.append(list);
 }
 p.append(el('p',motto,'motto'));actions(p,ultimate);
}
function beginReview(){
 if(!reviewing())return;
 run=null;
 review={codes:Object.keys(state.pending),done:[],phase:0,attempt:0};
 reviewScreen();
}
function reviewScreen(){
 const code=review.codes[review.done.length];
 const p=shell('Ma revanche');
 progress(p,review.codes.length,review.done.length);
 const {phase,attempt}=review;
 const exercise=practice(code,state.pending[code].index,attempt,phase);
 const {t}=exercise;
 p.append(el('h3',['Je comprends','Je m’entraîne','Je vérifie'][phase]),el('p',labels[code]),portraits(t.c));
 if(phase===0){
  p.append(bubble('Le point à travailler',exercise.explanation),bubble('Exemple',t.model),button('Continuer',()=>{review.phase=1;reviewScreen();}));
  return;
 }
 p.append(el('p',t.i===0?'Écris la phrase en anglais. '+t.c.person.name+' '+t.club.habit+'.':t.prompt));
 if(t.i===3)p.append(bubble('Indice',reply(t.c,true)));
 const options=el('div'),feedback=el('div');
 feedback.setAttribute('role','status');p.append(options,feedback);
 const submit=value=>{
  if(!value.trim()){feedback.textContent='Écris ou choisis une réponse.';return;}
  const result=exercise.check(value);
  if(!result.ok){
   feedback.replaceChildren(bubble('À revoir',result.detail,'wrong'));
   if(phase===2){
    options.replaceChildren();
    feedback.append(button('Continuer',()=>{review.attempt++;review.phase=0;reviewScreen();}));
   }
   return;
  }
  options.replaceChildren();
  feedback.replaceChildren(bubble('✓ Bien joué !',value,'good'));
  if(phase===1){
   feedback.append(button('Continuer',()=>{review.phase=2;reviewScreen();}));
   return;
  }
  resolve(state,code);persist();review.done.push(code);
  feedback.append(button(review.done.length===review.codes.length?'Voir mon bilan':'Continuer',()=>{
   if(review.done.length<review.codes.length){review.phase=review.attempt=0;reviewScreen();return;}
   const done=review.done;review=null;
   const end=shell('Revanche réussie !');
   end.append(el('p','Difficultés surmontées : '+done.map(k=>labels[k]).join(', ')+'.'),el('p',reviewing()?'Il reste des difficultés à travailler.':'Tu as vérifié toutes les difficultés repérées.'),el('p',motto));
   actions(end);
  }));
 };
 if(phase===1||t.i===3)choices(options,shuffle(phase===1?exercise.options:t.c.clubs),submit);
 else field(options,submit);
}
home();
