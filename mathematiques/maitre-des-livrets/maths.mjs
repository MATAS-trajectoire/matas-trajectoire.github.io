export const tables=Array.from({length:12},(_,i)=>i+1);
export const pairs=tables.flatMap(a=>tables.map(b=>[a,b]));
export const family=(a,b)=>Math.min(a,b)+'×'+Math.max(a,b);
export const products=table=>tables.map(n=>n*table);
export const common=(a,b)=>products(a).filter(n=>products(b).includes(n));
export const factorizations=n=>pairs.filter(([a,b])=>a<=b&&a*b===n);
export const factor=n=>Number.isInteger(n)&&n>=1&&n<=12;
export const operations={mul:'Multiplications',div:'Divisions',hole:'Calculs à trou'};
export const views={mul:'Produits',div:'Divisions',factor:'Facteurs manquants',other:'Autres calculs à trou'};
export const levels=['Les fondations','On construit','On progresse','On se dépasse','Jusqu’à 12','Dans les deux sens','Les nombres disparus','Le grand défi'];
export const foundations=[1,2,5,10],middle=[3,4,6],challenges=[7,8,9,11,12];
export const activities={
 duel:['Le duel des livrets','Choisis le bon produit.'],
 calcul:['Le calculateur','Retrouve le produit de tête.'],
 detecteur:['Le détective du nombre disparu','Retrouve le nombre caché, quelle que soit sa place.'],
 diviseur:['Le diviseur','Retrouve le quotient à partir des livrets.'],
 famille:['La famille des quatre','Relie produits et divisions associées.'],
 memory:['Le Memory des livrets','Associe les cartes de même valeur.'],
 multiples:['La chasse aux multiples','Repère les résultats des livrets.'],
 batisseur:['Le bâtisseur de produits','Construis un produit avec des paires de facteurs.']
};
export function shuffle(xs,rng=Math.random){
 const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;
}
export const strategies=[
 ['Conserve le nombre.','Multiplier par 1 conserve le nombre.'],
 ['Double le nombre.','Additionne deux fois le nombre.'],
 ['Double, puis ajoute encore une fois le nombre.','Décompose 3 en 2 + 1.'],
 ['Double deux fois.','Décompose 4 en 2 × 2.'],
 ['Prends la moitié du produit par 10.','5, c’est la moitié de 10.'],
 ['Pars du livret de 5 et ajoute une fois le nombre.','Décompose 6 en 5 + 1.'],
 ['Pars du livret de 5 et ajoute le double.','Décompose 7 en 5 + 2.'],
 ['Double trois fois.','Décompose 8 en 2 × 2 × 2.'],
 ['Multiplie par 10, puis retire une fois le nombre.','Décompose 9 en 10 − 1.'],
 ['Multiplie le nombre par 10.','Pour ces entiers, ajoute un zéro à droite.'],
 ['Multiplie par 10, puis ajoute une fois le nombre.','Décompose 11 en 10 + 1.'],
 ['Multiplie par 10, puis ajoute le double du nombre.','Décompose 12 en 10 + 2.'],
];
export function strategy(a,b){
 const p=a*b,exp=[String(b),`${b} + ${b}`,`${2*b} + ${b}`,`2 × ${2*b}`,`${10*b} ÷ 2`,`${5*b} + ${b}`,`${5*b} + ${2*b}`,`2 × ${4*b}`,`${10*b} − ${b}`,`10 × ${b}`,`${10*b} + ${b}`,`${10*b} + ${2*b}`][a-1];
 return {hint:strategies[a-1][0],detail:a===1?`1 × ${b} = ${b}.`:a===10?`10 × ${b} = ${p}.`:`${a} × ${b} = ${exp} = ${p}.`};
}
export const forms=['mul','div','ml','mr','mp','dn','dd','dq'];
export function fact(a,b,form='mul',table=a){
 const p=a*b,calc={mul:`${a} × ${b} = ?`,div:`${p} ÷ ${a} = ?`,ml:`? × ${b} = ${p}`,mr:`${a} × ? = ${p}`,mp:`${a} × ${b} = ?`,dn:`? ÷ ${a} = ${b}`,dd:`${p} ÷ ? = ${b}`,dq:`${p} ÷ ${a} = ?`};
 const answers={mul:p,div:b,ml:a,mr:b,mp:p,dn:p,dd:a,dq:b};
 const strat=strategy(a,b);
 const hint=['mul','mp'].includes(form)?strat.hint:['ml','mr'].includes(form)?
  'Cherche le facteur qui, multiplié par le facteur visible, donne le produit.':form==='dn'?
  'Multiplie le quotient par le diviseur.':'Retrouve la multiplication qui relie le dividende aux deux autres nombres.';
 const detail=['mul','mp'].includes(form)?strat.detail:`${calc[form].replace('?',answers[form])}, car ${a} × ${b} = ${p}.`;
 const view=form==='mul'?'mul':form==='div'?'div':['ml','mr'].includes(form)?'factor':'other';
 return {id:form+':'+a+':'+b,a,b,table,form,view,group:family(a,b),calc:calc[form],answer:answers[form],hint,detail,kind:'text',prompt:'Trouve le nombre qui manque.'};
}
export function explanation(q, fallback=q.detail){
 // Dans une série mixte, les calculs à trou gardent l’activité « mixte ».
 // Les divisions ordinaires et les multiplications gardent leur correction habituelle.
 if(q.activity!=='detecteur'&&!(q.activity==='mixte'&&['ml','mr','mp','dn','dd','dq'].includes(q.form)))return fallback;
 const {a,b,form}=q,p=a*b;
 switch(form){
 case 'ml':case 'mr':{
  const [known,missing]=form==='ml'?[b,a]:[a,b];
  return `Pour trouver le facteur manquant, divise le produit par le facteur connu : ${p} ÷ ${known} = ${missing}.`;
 }
 case 'mp':return `Pour trouver le produit manquant, multiplie les deux facteurs : ${a} × ${b} = ${p}.`;
 case 'dn':return `Pour trouver le dividende manquant, multiplie le diviseur par le quotient : ${a} × ${b} = ${p}.`;
 case 'dd':return `Pour trouver le diviseur manquant, divise le dividende par le quotient : ${p} ÷ ${b} = ${a}.`;
 case 'div':case 'dq':return `Pour trouver le quotient manquant, divise le dividende par le diviseur : ${p} ÷ ${a} = ${b}.`;
 default:return fallback;
 }
}
export const isWrittenProduction=result=>result.format==='text'||result.activity==='batisseur'&&result.format==='factors';

export function distractors(q,rng){
 const {a,b,answer}=q;
 const candidates=['mul','mp','dn'].includes(q.form)?
  [a*(b===12?b-1:b+1),(a===12?a-1:a+1)*b,(a-1)*b,a+b,Number(String(answer).split('').reverse().join(''))]:
  [answer-1,answer+1,a,b,answer-2,answer+2];
 const max=['mul','mp','dn'].includes(q.form)?144:12;
 const valid=[...new Set(candidates)].filter(n=>n>0&&n<=max&&n!==answer);
 for(let offset=1;valid.length<3;offset++)for(const n of [answer+offset,answer-offset])if(n>0&&n<=max&&n!==answer&&!valid.includes(n))valid.push(n);
 return shuffle([answer,...valid.slice(0,3)],rng);
}
export function familyFacts(a,b){
 return a===b?[fact(a,b),fact(a,b,'div')]:[fact(a,b),fact(b,a),fact(a,b,'div'),fact(b,a,'div')];
}
export function numeric(text){
 const value=String(text??'').trim();
 return /^\d{1,5}$/.test(value)?Number(value):null;
}
export function typedPairs(given){
 if(!Array.isArray(given))return [];
 return given.map(text=>{
  const m=String(text??'').trim().match(/^(\d{1,2})\s*[×xX*]\s*(\d{1,2})$/);
  if(!m||!factor(+m[1])||!factor(+m[2]))return '';
  return family(+m[1],+m[2]);
 });
}
export function grade(q,value){
 if(value?.unknown)return {ok:false,unknown:true};
 if(q.kind==='multi'){
  const choices=Array.isArray(value)?value:[];
  return {ok:choices.length===q.answer.length&&new Set(choices).size===choices.length&&choices.every(x=>q.answer.includes(x))};
 }
 if(q.kind==='slots'){
  const locked=q.slots.map((s,i)=>numeric(value?.[i])===s.answer);
  return {ok:locked.every(Boolean),locked};
 }
 if(q.kind==='factors'){
  const typed=typedPairs(value),unique=new Set();
  const locked=typed.map(t=>{const ok=q.answer.includes(t)&&!unique.has(t);if(ok)unique.add(t);return ok;});
  return {ok:typed.length===q.want&&locked.every(Boolean),locked};
 }
 return {ok:numeric(value)===q.answer};
}
export const expected=q=>q.kind==='slots'?q.slots.map(s=>s.calc.replace('?',s.answer)).join(' · '):Array.isArray(q.answer)?q.answer.join(' · '):String(q.answer);
export const describe=value=>value?.unknown?'Je ne sais pas':Array.isArray(value)?value.join(' · '):String(value??'');
