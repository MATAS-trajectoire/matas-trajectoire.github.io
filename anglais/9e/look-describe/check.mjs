import {activities} from './data.mjs';

export const rules={
 pronoun:['Pronom','Identifie la personne : he, she, they, ou I si tu joues son rôle.'],
 missing:['Auxiliaire manquant','Place am, is ou are entre le sujet et le verbe en -ing.'],
 auxiliary:['Accord de l’auxiliaire','Utilise I am, he/she is, et they are.'],
 ing:['Forme en -ing','Après am, is ou are, le verbe de l’action se met en -ing.'],
 spelling:['Orthographe du participe','Vérifie la formation du participe : play → playing, take → taking, run → running.'],
 order:['Ordre des mots','Dans la réponse, écris le sujet, puis am/is/are, puis l’action.'],
 words:['Vocabulaire','Vérifie les mots anglais qui désignent l’action observée.'],
 observe:['Observation','Regarde l’objet et le geste des personnages demandés. Puis décris cette action.']
};
export const normalize=s=>s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
 .replace(/[’‘]/g,"'").replace(/\b(he|she|it)'s\b/g,'$1 is').replace(/\bthey're\b/g,'they are').replace(/\bi'm\b/g,'i am')
 .replace(/\s*[.!?]+$/,'').replace(/\s+/g,' ');
const activitiesFor=a=>[a.ing+' '+a.object,...a.aliases];
const fail=(code,detail)=>({ok:false,code,detail:detail??rules[code]?.[1]??'Écris une phrase complète qui décrit l’action observée.'});
const ok=()=>({ok:true});
export function assess(q,raw){
 const normalized=normalize(raw);
 const name=normalize(q.actors[0].person.name);
 const contraction=name+"'s ";
 const text=q.actors.length===1&&normalized.startsWith(contraction)
  ?name+' is '+normalized.slice(contraction.length):normalized;
 if(!text)return fail(null,'Écris ou choisis une réponse.');
 const {actors,pronoun,aux,action}=q;
 const names=actors.map(x=>normalize(x.person.name));
 const subjects=[pronoun.toLowerCase()];
 if(pronoun!=='I')subjects.push(names.join(' and '),[...names].reverse().join(' and '));
 const subject=subjects.find(x=>text===x||text.startsWith(x+' '));
 if(!subject){
  if(subjects.some(x=>new RegExp('^(am|is|are) '+x+'(?: |$)').test(text)))return fail('order');
  if(/^(he|she|they|i|we|you|it) (am|is|are|\w+ing)( |$)/.test(text))return fail('pronoun');
  return fail(null,'Vérifie que ta réponse parle bien de '+actors.map(x=>x.person.name).join(' et ')+'.');
 }
 const rest=text.slice(subject.length).trim();
 if(!rest)return fail(null);
 const [verb,...words]=rest.split(' ');
 const tail=words.join(' ');
 if(!['am','is','are'].includes(verb)){
  if(/\b(am|is|are)\b/.test(rest))return fail('order');
  if(activitiesFor(action).includes(rest))return fail('missing');
  return fail(null);
 }
 if(verb!==aux)return fail('auxiliary','Avec '+pronoun+', utilise '+aux+'.');
 if(!tail)return fail(null,'Il manque l’action après '+aux+'.');
 if(activitiesFor(action).includes(tail))return ok();
 if(/\b(not|never)\b/.test(tail))return fail(null,'Décris ce que fait la personne, avec une phrase affirmative.');
 if(Object.values(activities).some(a=>a!==action&&activitiesFor(a).includes(tail)))return fail('observe');
 const basePhrases=[action.base+' '+action.object,...action.baseAliases];
 if(tail===action.base||basePhrases.includes(tail))return fail('ing');
 const malformed=[action.ing.slice(0,-1),action.base+'ing',action.base+'eing',action.base.slice(0,-1)+'ing'].filter(x=>x!==action.ing);
 if(malformed.includes(words[0])&&words.slice(1).join(' ')===action.object)return fail('spelling',action.base+' → '+action.ing+'.');
 if(words[0]===action.ing)return fail('words');
 return fail(null,'Vérifie la formulation et l’activité. Exemple de structure : '+pronoun+' '+aux+' + verbe en -ing.');
}

export function answerChoices(q,shuffle){
 const wrongAction=shuffle(Object.values(activities).filter(a=>a!==q.action))[0];
 const wrongAux=q.aux==='is'?'are':'is';
 return shuffle([q.answer,q.pronoun+' '+wrongAux+' '+q.action.ing+' '+q.action.object+'.',
  q.pronoun+' '+q.aux+' '+wrongAction.ing+' '+wrongAction.object+'.']);
}
