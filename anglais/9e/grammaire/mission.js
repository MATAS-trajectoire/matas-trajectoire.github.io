const get = id => document.getElementById(id);
function shuffle(items){
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}
const normalize = text => text.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?]+$/, '').replace(/\s+/g,' ');
let missed=new Set(), previous=-1, deck=[];
try {
  const saved=JSON.parse(localStorage.getItem(mission.key));
  if(Array.isArray(saved)) missed=new Set(saved.filter(skill=>Object.hasOwn(mission.rules,skill)));
} catch {}
function save(){
  get('review').disabled=!missed.size;
  try { localStorage.setItem(mission.key,JSON.stringify([...missed])); } catch {}
}
save();
for(const rule of Object.values(mission.rules)){
  const item=document.createElement('li');
  item.textContent=rule;
  get('rules').append(item);
}
let mode, rounds, position, errors, locked, results, feedback='', progress=0;
const runKey=mission.key+'-active';
let active=null;
if(mission.resume){
 try{active=JSON.parse(localStorage.getItem(runKey));}catch{}
}
function updateResume(){
 if(!mission.resume)return;
 get('resume').hidden=get('abandon').hidden=!active;
}
function saveRound(){
 if(!mission.resume)return;
 active={mode,previous,deck,rounds:rounds.map(round=>round.skill),position,errors,locked,results,feedback};
 try{localStorage.setItem(runKey,JSON.stringify(active));}catch{}
 updateResume();
}
function discard(){
 active=null;
 try{localStorage.removeItem(runKey);}catch{}
 updateResume();
}
function resume(){
 ({mode,previous,deck,position,errors,locked,results,feedback}=active);
 const built=mission.build(mission.variants[previous]);
 rounds=active.rounds.map(skill=>built.find(round=>round.skill===skill));
 get('reference').hidden=mode==='ultimate';
 get('reference').open=false;
 screen('game');render(true);
}
try { progress=Number(localStorage.getItem(mission.key+'-completed'))||0; } catch {}
if(mission.scene){
 const status=document.createElement('p');
 status.id='completed';
 status.textContent='Missions réussies : '+progress;
 get('menu').append(status);
}
function screen(id){
  for(const panel of ['menu','game','end']) get(panel).hidden=panel!==id;
  get('back').hidden=id==='menu';
}
function start(kind){
  if(active&&!confirm('Abandonner la partie enregistrée et recommencer ?'))return;
  mode=kind;
  if(!deck.length){
    deck=shuffle(mission.variants.map((_,i)=>i));
    if(deck.length>1&&deck.at(-1)===previous) deck.unshift(deck.pop());
  }
  previous=deck.pop();

  rounds=mission.build(mission.variants[previous]);
  if(kind==='review') rounds=rounds.filter(round=>missed.has(round.skill));
  if(kind==='ultimate') rounds=rounds.filter(round=>round.ultimate);
  if(!rounds.length) return;
  position=errors=0;
  results=[];
  get('reference').hidden=kind==='ultimate';
  get('reference').open=false;
  screen('game');
  render();
}
function button(label,action){
  const node=document.createElement('button');
  node.type='button';
  node.textContent=label;
  node.addEventListener('click',action);
  return node;
}
function render(restoring=false){
  if(!restoring){locked=false;feedback='';saveRound();}
  const round=rounds[position], form=get('answer');
  get('progress').textContent=(position+1)+' / '+rounds.length;
  get('stage').textContent=mode==='review'?'Ma revanche':round.stage;
  get('prompt').textContent=mode==='ultimate'?round.ultimate:mode==='review'?(round.review??round.prompt):round.prompt;
  get('evidence').hidden=mode!=='story'||position===0;
  get('evidence').textContent=mode==='story'&&position?rounds[position-1].clue:'';
  get('feedback').textContent=feedback;
  get('next').hidden=!locked;
  form.replaceChildren();
  if(locked){get('next').focus();return;}
  const scene=get('scene');
  if(scene&&mission.scene){
    scene.replaceChildren();
    for(const card of mission.scene(mission.variants[previous],position,mode)){
      const tile=card.choice?button('',()=>grade(card.choice)):document.createElement('div');
      tile.className='scene-card';
      tile.dataset.state=card.state;
      for(const [tag,value] of [['span',card.icon],['strong',card.label],['small',card.state]]){
        const element=document.createElement(tag);
        element.textContent=value;
        tile.append(element);
      }
      (card.choice?form:scene).append(tile);
    }
  }
  form.onsubmit=event=>event.preventDefault();
  get('stage').focus();
  if(form.children.length)return;
  if(round.options&&mode==='story'){
    shuffle(round.options).forEach(option=>form.append(button(option,()=>grade(option))));
    return;
  }
  const input=document.createElement('input');
  input.setAttribute('aria-label','Ta réponse en anglais');
  input.lang='en';
  input.autocomplete='off';
  input.autocapitalize='off';
  input.spellcheck=false;
  const validate=button('Valider',()=>grade(input.value));
  validate.className='validate-answer';
  form.append(input,validate);
  form.onsubmit=event=>{event.preventDefault();grade(input.value);};
  if(round.tokens&&mode==='story'){
    const tokens=document.createElement('div');
    shuffle(round.tokens).forEach(token=>{
      const tile=button(token,()=>{input.value=[input.value,token].filter(Boolean).join(' ');tile.disabled=true;});
      tokens.append(tile);
    });
    tokens.append(button('Effacer',()=>{
      input.value='';
      tokens.querySelectorAll('button').forEach(tile=>tile.disabled=false);
    }));
    form.append(tokens);
  }
}
function grade(value){
  if(locked||!value.trim()) return;
  const round=rounds[position];
  const answers=[(mode==='ultimate'?round.ultimateAnswer:mode==='review'?round.reviewAnswer:null)??round.answer,...(round.alternatives??[])];
  const answerText=round.diagnose?normalize(value).replace(/[.!?,:;]+$/,''):normalize(value);
  const exact=answers.some(answer=>normalize(answer)===answerText);
  const grammar=round.grammar;
  let structure=false;
  if(grammar){
    const words=normalize(value).replace(/[,;:]/g,' ').split(/\s+/);
    const prefix=grammar.prefix.map(normalize);
    if(grammar.pronouns?.includes(words.slice(0,2).join(' ')))words.splice(0,2,prefix[0]);
    if(grammar.pronouns?.includes(words[0]))words[0]=prefix[0];
    const rest=words.slice(prefix.length);
    structure=prefix.every((word,i)=>words[i]===word)&&
      rest.some(word=>/^[a-z]{2,}ing$/.test(word))&&
      !rest.some(word=>['not','never',"don't","doesn't"].includes(word));
    const activity=normalize(grammar.activity).split(' ');
    const typed=rest.slice(0,activity.length);
    const near=(a,b)=>a===b||(Math.abs(a.length-b.length)<=1&&
      [...a].some((_,i)=>a.slice(0,i)+a.slice(i+1)===b)||
      a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length===1||
      Math.abs(a.length-b.length)===1&&[...b].some((_,i)=>b.slice(0,i)+b.slice(i+1)===a));
    structure=structure&&typed.length===activity.length&&typed.every((word,i)=>near(word,activity[i]));
  }
  const correct=exact||structure;
  const note=correct&&!exact?' Structure correcte. Formulation proposée : '+answers[0]+'.':'';
  const rule=mission.rules[round.skill];
  const diagnostic=!correct&&round.diagnose?round.diagnose(normalize(value).replace(/[,:;]+$/,'')):null;
  const explanation=diagnostic?.text??rule;
  if(!correct){
    errors++;
    if(rule&&diagnostic?.grammar!==false){missed.add(round.skill);save();}
    if(mode!=='ultimate'){
      get('feedback').textContent=(explanation??'Relis la réponse du gardien à l’étape précédente.')+(rule?' Réessaie pour débloquer l’indice.':'');
      if(!rule) get('feedback').textContent+=' '+rounds[position-1].clue;
      feedback=get('feedback').textContent;saveRound();return;
    }
    results.push(explanation+' Réponse possible : '+answers[0]+'.');
  }else if(mode==='review'){
    missed.delete(round.skill);
    save();
  }
  if(mode==='ultimate'&&note)results.push(note.trim());
  locked=true;
  get('answer').querySelectorAll('button,input').forEach(node=>node.disabled=true);
  get('feedback').textContent=mode==='ultimate'?'Réponse enregistrée.':mode==='review'?'Bien joué. '+rule+note:round.clue+note;
  feedback=get('feedback').textContent;saveRound();
  get('next').hidden=false;
  get('next').focus();
}
get('next').onclick=()=>{
  if(!locked)return;
  position++;
  if(position<rounds.length){render();return;}
  locked=false;
  if(mission.resume)discard();
  screen('end');
  get('outcome').textContent=mode==='review'?'Revanche terminée':mode==='ultimate'&&errors?'Dossier à reprendre':(mission.success??'Brevet retrouvé !');
  get('result').textContent=errors?errors+' erreur(s). '+results.join(' '):'Toutes les réponses sont justes.';
  if(mode==='ultimate'&&!errors) get('result').textContent+=' '+rounds.at(-1).clue+' '+(mission.success??'Tu récupères le brevet.');
  if(mode==='ultimate'&&!errors&&results.length)get('result').textContent+=' '+results.join(' ');
  if(mission.scene&&mode!=='review'&&(mode==='story'||!errors)){
    progress++;
    get('completed').textContent='Missions réussies : '+progress;
    try{localStorage.setItem(mission.key+'-completed',String(progress));}catch{}
  }
  get('outcome').focus();
};
get('start').onclick=()=>start('story');
get('ultimate').onclick=()=>start('ultimate');
get('review').onclick=()=>start('review');
get('back').onclick=()=>{screen('menu');get('start').focus();};

if(mission.resume){
 get('resume').onclick=resume;
 get('abandon').onclick=()=>{if(confirm('Abandonner cette partie en cours ?'))discard();};
 updateResume();
}
