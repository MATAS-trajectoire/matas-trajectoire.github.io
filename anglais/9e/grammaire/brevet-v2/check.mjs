import {places} from './scenarios.mjs';

export const rules={
 past:['Verbe irrégulier au passé','Pour raconter un événement terminé, emploie la forme passée du verbe.'],
 base:['Base verbale après did','Après did ou didn’t, le verbe principal reprend sa forme de base.'],
 order:['Ordre des mots','Place did avant le sujet dans une question : Where + did + you + base verbale ?'],
 auxiliary:['Auxiliaire did','Au passé, utilise did pour interroger et didn’t pour nier.'],
 word:['Mot interrogatif','Utilise What pour l’objet ou l’action, Where pour le lieu et When pour le moment.'],
 meaning:['Compréhension des indices','Compare l’objet indiqué par le témoin aux détails des trois lieux, puis élimine le lieu exclu.'],
 words:['Vocabulaire de l’enquête','Vérifie le verbe et l’objet demandés. Le sens de ta phrase doit correspondre au témoignage.']
};
export const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
 .replace(/[’‘]/g,"'").replace(/\bdidn't\b/g,'did not')
 .replace(/[,!?]+/g,' ').replace(/[.]+$/,'').replace(/\s+/g,' ').trim();
const good={ok:true};
const fail=(code,detail)=>({ok:false,code,detail:detail??rules[code]?.[1]??'Vérifie le sens de ta réponse et compare-la à la consigne.'});
const oneOf=(text,list)=>list.some(x=>text===norm(x));
const distinct=list=>[...new Set(list)];
export function objects(s){return distinct([s.object,s.short,s.article,'it',s.target==='storage'?'the green carton':s.object]);}

export function assess(t,raw){
 const text=norm(raw), {s,kind,model,base,past}=t;
 if(!text)return fail(null,'Écris ou choisis une réponse.');
 if(kind==='place')return oneOf(text,[model])?good:fail('meaning');
 if(kind==='past'){
  const stem=norm(t.who.name);
  const suffixes=objects(s).filter(x=>x!=='it').flatMap(o=>[o,o+' '+s.start]);
  const forms=verb=>[verb,...suffixes.flatMap(tail=>[stem+' '+verb+' '+tail,'yesterday '+stem+' '+verb+' '+tail,stem+' '+verb+' '+tail+' yesterday'])];
  if(oneOf(text,[model,...forms(past)]))return good;
  if(oneOf(text,[...forms(base),...forms(s.wrong)]))return fail('past','Ici, « '+base+' » devient « '+past+' » au passé.');
  return fail(null);
 }
 if(kind==='negative'){
  const subjects=[t.who.name,t.who.pronoun].map(norm);
  const place=places[s.excluded].label.toLowerCase();
  const names=[place,place.replace(/^the /,'')];
  const tail=(verb)=>objects(s).flatMap(o=>names.map(n=>verb+' '+o+' to '+n));
  for(const who of subjects){
   const endings=tail(base).concat(tail('bring'));
   if(oneOf(text,endings.map(x=>who+' did not '+x)))return good;
   if(oneOf(text,[...tail(past),...tail(s.noWrong),...tail('brought')].map(x=>who+' did not '+x)))return fail('base','Après didn’t, écris « '+base+' » ou « bring », à la forme de base.');
   if(oneOf(text,[...endings,...tail(past)].flatMap(x=>[who+' not '+x,who+' does not '+x])))return fail('auxiliary',"Pour dire ce qui ne s’est pas passé, utilise didn't.");
   if(text.startsWith(who+' did not '+base+' '))return fail('words');
  }
  return fail(null);
 }
 if(kind==='question'){
  const word=t.word.toLowerCase();
  const tails=kindTails(t);
  const starts=tails.map(x=>word+' did you '+x);
  if(oneOf(text,[model,...starts]))return good;
  if(oneOf(text,tails.map(x=>word+' you did '+x)))return fail('order');
  if(oneOf(text,tails.flatMap(x=>[word+' do you '+x,word+' does you '+x])))return fail('auxiliary','Pour une question sur hier, utilise did.');
  if(oneOf(text,tails.flatMap(x=>['what','where','when'].filter(w=>w!==word).map(w=>w+' did you '+x))))return fail('word');
  if(oneOf(text,kindTails(t,true).map(x=>word+' did you '+x)))return fail('base','Après did, utilise « '+base+' ».');
  if(text.startsWith(word+' did you '+base+' '))return fail('words');
  return fail(null,'Adresse-toi directement au témoin. Vérifie que la question correspond à la consigne.');
 }
 if(kind==='report'){
  const parts=text.split(/\s*(?:[.;]|\band\b)\s*/).filter(Boolean);
  if(parts.length!==2)return fail(null,'Écris deux phrases pour résumer les deux moments de l’enquête.');
  const subjects=[s.first.name,s.first.pronoun], final=[s.third.name,s.third.pronoun];
  const [location]=Object.values(places).filter(p=>norm(t.parts[1]).endsWith(' '+norm(p.label)));
  if(!location)return fail(null);
  const actual=location.label.toLowerCase(), short=actual.replace(/^the /,'');
  const starts=(verb)=>subjects.flatMap(n=>objects(s).flatMap(o=>[n+' '+verb+' '+o,n+' '+verb+' '+o+' '+s.start]));
  const ends=(verbs)=>final.flatMap(n=>verbs.flatMap(v=>objects(s).flatMap(o=>[n+' '+v+' '+o+' in '+actual,n+' '+v+' '+o+' in '+short,n+' '+v+' '+o+' at '+actual])));
  const first=oneOf(parts[0],[...starts(past),...starts(past).map(x=>'yesterday '+x)]);
  if(!first&&oneOf(parts[0],starts(base)))return fail('past','Au passé, « '+base+' » devient « '+past+' ».');
  if(first&&oneOf(parts[1],ends(['put','left','placed'])))return good;
  if(first&&oneOf(parts[1],ends(['putted','leave','place'])))return fail('past','Dans le rapport, emploie la forme passée. « Put » reste « put ».');
  return fail(null,'Vérifie qui a manipulé l’objet au début et qui l’a placé au lieu choisi.');
 }
 return fail(null);
}

function kindTails(t,inflected=false){
 const {s,base,past,i}=t;
 const verb=inflected?past:base;
 if(i===1)return objects(s).map(o=>verb+' with '+o);
 if(s.questionWord==='What')return objects(s).map(o=>verb+' next to '+o);
 const aliases=inflected?[]:(base==='put'?['place']:base==='leave'?['put']:[]);
 return [verb,...aliases].flatMap(v=>objects(s).map(o=>v+' '+o));
}
