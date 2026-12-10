export const labels={
 agreement:'Accord à la troisième personne',aux:'Choix de do ou does',order:'Ordre des mots',
 base:'Forme après do ou does',ing:'Structure like + -ing',like:'Accord de like ou likes',
 words:'Vocabulaire',meaning:'Compréhension des indices'
};
export const explain={
 agreement:'Au présent simple, ajoute -s au verbe avec he, she ou un prénom.',
 aux:'Utilise do avec they et does avec he ou she.',
 order:'Place l’auxiliaire avant le sujet, puis le verbe.',
 base:'Après do ou does, utilise la forme de base, par exemple like.',
 ing:'Dans cette activité, montre la structure like + -ing : like playing.',
 like:'Utilise likes avec he ou she, et like avec they.',
 words:'Vérifie que les mots désignent bien le loisir demandé.',
 meaning:'Relis ce que les personnages aiment faire et associe cette activité à un club.'
};
export const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'").trim().replace(/\s*[.!?]+$/,'').replace(/\s+/g,' ');
const pass=(parts=[],note='')=>({ok:true,parts,note});
const fail=(code,parts=[],detail='')=>({ok:false,code,parts,detail:detail||explain[code]||'Reviens à la consigne et vérifie que ta réponse est complète et porte sur le loisir demandé.'});
export function assess(t,raw){
 const {c,i,club}=t, s=norm(raw), name=norm(c.person.name), p=c.pronoun;
 if(!s)return fail(null,[],'Écris ou choisis une réponse.');
 if(i===3)return s===norm(c.target.label)?pass():fail('meaning');
 if(i===0){
  if([club.third,name+' '+club.third+' '+club.object,c.person.pronoun+' '+club.third+' '+club.object].includes(s))return pass();
  if([club.base,name+' '+club.base+' '+club.object,c.person.pronoun+' '+club.base+' '+club.object].includes(s))return fail('agreement');
  if(s===name+' does '+club.third+' '+club.object)return fail('base',[],'Dans cette phrase affirmative simple, écris directement '+club.third+'. Après does, la forme serait '+club.base+'.');
  return fail(null);
 }
 const pair=c.partner?[name+' and '+norm(c.partner.name),norm(c.partner.name)+' and '+name,'they']:[name,p];
 const q=i!==4;
 const aux=c.partner?'do':'does';
 const subject=pair.find(w=>q?s.split(' ').slice(1).join(' ').startsWith(w+' '):s.startsWith(w+' '));
 if(!subject){
  if(q&&pair.some(w=>s.startsWith(w+' '+aux+' ')))return fail('order');
  return fail(null,[],'Vérifie le sujet et écris une phrase complète sur les personnes et le loisir demandés.');
 }
 const bits=s.split(' '), offset=(q?1:0)+subject.split(' ').length;
 if(q&&bits[0]!==aux)return /^(do|does)$/.test(bits[0])?fail('aux'):fail(null);
 const parts=q?['Sujet et auxiliaire bien placés.']:['Sujet bien identifié.'];
 const verb=bits[offset];
 if(q&&verb==='likes')return fail('base',parts);
 if(!q&&['like','likes'].includes(verb)&&verb!==(c.partner?'like':'likes'))return fail('like',parts);
 if(verb!==(q||c.partner?'like':'likes'))return fail(null,parts);
 parts.push('Forme de like correcte.');
 const tail=bits.slice(offset+1).join(' ');
 if(/\b(not|never|don't|doesn't)\b/.test(tail))return fail(null,parts,'Ta phrase exprime une négation. Ici, pose une question neutre ou indique le loisir apprécié.');
 const variants=club.activities;
 const cleanTail=tail.replace(/^(really|also) /,'').replace(/ (very much|a lot)$/,'');
 if(variants.includes(cleanTail))return pass(parts);
 if(q===false&&variants.some(a=>tail.startsWith(a+', so '))&&tail.endsWith(' is a good choice')) {
  const ending=tail.split(', so ')[1];
  if([norm(club.label),'the '+norm(club.label)].some(x=>ending===x+' is a good choice'))return pass(parts);
 }
 if(variants.some(a=>tail==='to '+a.replace(/^\S+/,w=>({making:'make',taking:'take',playing:'play',drawing:'draw',acting:'act',shooting:'shoot',performing:'perform'})[w])))
  return {...fail('ing',parts,'Ta phrase est possible en anglais. Ici, montre aussi la structure like + -ing.'),validEnglish:true};
 if(tail===club.base+' '+club.object||tail===club.base||variants.some(a=>tail===a.replace(/^(making|taking|playing|drawing|acting)\b/,w=>({making:'make',taking:'take',playing:'play',drawing:'draw',acting:'act'})[w])))return fail('ing',parts);
 if(tail&&variants.some(a=>tail.split(' ')[0]===a.split(' ')[0])&&!/\b(not|never|hate|don't|doesn't)\b/.test(tail)){
  const fixes={'comcis':'comics','phots':'photos','pictuers':'pictures'};
  if(variants.includes(tail.split(' ').map(w=>fixes[w]??w).join(' ')))return pass(parts,'Petite coquille dans le vocabulaire. Modèle : '+t.model);
  return fail('words',[...parts,'Structure like + -ing présente.']);
 }
 return fail(null,parts);
}
