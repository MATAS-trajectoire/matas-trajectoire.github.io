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
let missed=new Set(), previous=-1;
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
let mode, rounds, position, errors, locked, results;
function screen(id){
  for(const panel of ['menu','game','end']) get(panel).hidden=panel!==id;
  get('back').hidden=id==='menu';
}
function start(kind){
  mode=kind;
  const candidates=mission.variants.map((_,i)=>i).filter(i=>i!==previous);
  previous=shuffle(candidates)[0]??0;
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
function render(){
  locked=false;
  const round=rounds[position], form=get('answer');
  get('progress').textContent=(position+1)+' / '+rounds.length;
  get('stage').textContent=mode==='review'?'Ma revanche':round.stage;
  get('prompt').textContent=mode==='ultimate'?round.ultimate:mode==='review'?(round.review??round.prompt):round.prompt;
  get('evidence').hidden=mode!=='story'||position===0;
  get('evidence').textContent=mode==='story'&&position?rounds[position-1].clue:'';
  get('feedback').textContent='';
  get('next').hidden=true;
  form.replaceChildren();
  form.onsubmit=event=>event.preventDefault();
  get('stage').focus();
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
  form.append(input,button('Valider',()=>grade(input.value)));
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
  const correct=[round.answer,...(round.alternatives??[])].some(answer=>normalize(answer)===normalize(value));
  const rule=mission.rules[round.skill];
  if(!correct){
    errors++;
    if(rule){missed.add(round.skill);save();}
    if(mode!=='ultimate'){
      get('feedback').textContent=(rule??'Relis la réponse du gardien à l’étape précédente.')+(rule?' Réessaie pour débloquer l’indice.':'');
      if(!rule) get('feedback').textContent+=' '+rounds[position-1].clue;
      return;
    }
    results.push(rule+' Réponse possible : '+round.answer+'.');
  }else if(mode==='review'){
    missed.delete(round.skill);
    save();
  }
  locked=true;
  get('answer').querySelectorAll('button,input').forEach(node=>node.disabled=true);
  get('feedback').textContent=mode==='ultimate'?'Réponse enregistrée.':mode==='review'?'Bien joué. '+rule:round.clue;
  get('next').hidden=false;
  get('next').focus();
}
get('next').onclick=()=>{
  position++;
  if(position<rounds.length){render();return;}
  screen('end');
  get('outcome').textContent=mode==='review'?'Revanche terminée':mode==='ultimate'&&errors?'Dossier à reprendre':'Brevet retrouvé !';
  get('result').textContent=errors?errors+' erreur(s). '+results.join(' '):'Toutes les réponses sont justes.';
  if(mode==='ultimate'&&!errors) get('result').textContent+=' '+rounds.at(-1).clue+' Tu récupères le brevet.';
  get('outcome').focus();
};
get('start').onclick=()=>start('story');
get('ultimate').onclick=()=>start('ultimate');
get('review').onclick=()=>start('review');
get('back').onclick=()=>{screen('menu');get('start').focus();};
