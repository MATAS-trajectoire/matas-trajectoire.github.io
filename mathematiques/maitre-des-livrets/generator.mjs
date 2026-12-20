import {tables,pairs,family,products,common,factorizations,levels,foundations,shuffle,fact,distractors,familyFacts} from './maths.mjs';

const all=(q,activity,format,index,rng)=>{
 const choice=format==='qcm'||format==='mixte'&&index%2===0;
 return {...q,activity,kind:choice?'choice':'text',choices:choice?distractors(q,rng):null};
};
const domain=t=>`${t} × 1 à ${t} × 12`;
function hunt(a,b,index,rng){
 const inScope=products(a),second=b===a?(a%12)+1:b,shared=common(a,second);
 const type=index%5;
 const bad=shuffle(Array.from({length:144},(_,i)=>i+1).filter(n=>!inScope.includes(n)),rng);
 const wrong=bad[0];
 const base={id:`multiple:${a}:${b}:${type}`,activity:'multiples',a,b,table:a,view:'multiples',group:family(a,b),hint:'Vérifie si le nombre s’obtient avec un facteur compris entre 1 et 12.'};
 if(type===1)return {...base,kind:'choice',prompt:`Trouve l’intrus parmi les produits de ${domain(a)}.`,calc:'',choices:shuffle([...inScope.slice(1,4),wrong],rng),answer:wrong,detail:`${wrong} n’est aucun des produits de ${domain(a)}.`};
 if(type===2){
  const start=Math.min(8,b),answer=a*(start+1);
  return {...base,kind:'text',prompt:`Complète la suite du livret de ${a}.`,calc:`${a*start}, ?, ${a*(start+2)}`,answer,detail:`Ajoute ${a} à chaque pas : ${a*start} + ${a} = ${answer}.`};
 }
 if(type===3){
  const correct=shared.slice(0,5),wrongOptions=[...new Set([...inScope.filter(n=>!shared.includes(n)).slice(0,3),...products(second).filter(n=>!shared.includes(n)).slice(0,3),...bad.filter(n=>!shared.includes(n)).slice(0,3)])].slice(0,7);
  return {...base,kind:'multi',prompt:`Sélectionne les résultats communs aux livrets ${a} et ${second} (facteurs de 1 à 12).`,calc:'',choices:shuffle([...correct,...wrongOptions],rng),answer:correct,detail:correct.length?'Résultats communs proposés : '+correct.join(', ')+'.':'Aucun des nombres proposés ne figure dans les deux livrets.'};
 }
 if(type===4){
  const value=a*b,correct=tables.filter(t=>products(t).includes(value));
  return {...base,kind:'multi',prompt:'Quels livrets contiennent ce produit parmi leurs douze premiers résultats ?',calc:String(value),choices:tables,answer:correct,detail:`${value} appartient aux livrets : ${correct.join(', ')}.`};
 }
 const correct=shuffle(inScope,rng).slice(0,6);
 return {...base,kind:'multi',prompt:`Sélectionne les résultats du livret de ${a}, de ${domain(a)}.`,calc:'',choices:shuffle([...correct,...bad.slice(0,6)],rng),answer:correct,detail:'Parmi les nombres proposés, les résultats de ce livret sont '+correct.slice().sort((x,y)=>x-y).join(', ')+'.'};
}
function build(a,b,level,rng){
 const value=a*b,correct=factorizations(value).map(([x,y])=>family(x,y));
 const base={activity:'batisseur',id:'produit:'+value,table:a,a,b,group:family(a,b),view:'facteurs',
  calc:String(value),hint:'Cherche un diviseur entre 1 et 12, puis vérifie le facteur associé.',detail:
  `${correct.join(' · ')}. Inverser les facteurs conserve la même paire.`};
 if(level<=1){
  const bad=shuffle([...new Set(pairs.filter(([x,y])=>x*y!==value).map(([x,y])=>family(x,y)))],rng).slice(0,Math.max(2,5-correct.length));
  return {...base,kind:'multi',prompt:'Sélectionne les multiplications qui donnent ce produit.',choices:shuffle([...correct,...bad],rng),answer:correct};
 }
 const want=level===2?1:level===3?Math.min(3,correct.length):correct.length;
 return {...base,kind:'factors',prompt:want===1?'Écris une multiplication avec deux facteurs de 1 à 12.':
  `Écris ${want} paires différentes avec des facteurs de 1 à 12.`,want,answer:correct};
}
export function makeQuestion(activity,a,b,table,index,config={},rng=Math.random){
 const level=config.level??1,format=config.format??'mixte';
 if(activity==='multiples')return hunt(table,a===table?b:a,index,rng);
 if(activity==='batisseur')return build(table,a===table?b:a,level,rng);
 if(activity==='famille'){
  const facts=familyFacts(a,b);
  const shown=level===3?facts[0]:level>=4?facts.find(q=>q.form==='div'):null;
  let triangle=[a,b,a*b],slots=shown?facts.filter(q=>q.id!==shown.id):facts;
  if(level===2){
   const blanks=[{triangle:[null,b,a*b],slot:fact(a,b,'ml')},
    {triangle:[a,null,a*b],slot:fact(a,b,'mr')},{triangle:[a,b,null],slot:facts[0]}];
   ({triangle}=blanks[index%3]);slots=[blanks[index%3].slot];
  }
  if(shown)triangle=null;
  return {activity,id:'famille:'+family(a,b),a,b,table,view:'famille',group:family(a,b),kind:'slots',slots,
   triangle,calc:shown?shown.calc.replace('?',shown.answer):'',prompt:'Complète la famille multiplicative.',
   hint:'Les deux nombres de la base se multiplient pour donner le nombre du sommet.',
   detail:facts.map(s=>s.calc.replace('?',s.answer)).join(' · ')};
 }
 const op=activity==='duel'||activity==='calcul'?'mul':activity==='diviseur'?'div':
  activity==='detecteur'?'hole':(config.ops??['mul','div','hole'])[index%(config.ops?.length||3)];
 const holes=level<=2?['ml','mr']:['ml','mr','mp','dn','dd','dq'];
 const holeIndex=activity==='detecteur'?index:Math.floor(index/(config.ops?.length||3));
 const form=op==='hole'?holes[holeIndex%holes.length]:op;
 const mode=activity==='duel'?'qcm':activity==='calcul'?'ecrit':format;
 return all(fact(a,b,form,table),activity,mode,index,rng);
}
const task=q=>({id:q.id,steps:[q]});
function balanced(selected,count,rng,ordered=false){
 const out=[],queues=new Map(selected.map(t=>[t,[]]));
 for(let i=0;i<count;i++){
  const table=selected[i%selected.length];
  const queue=queues.get(table);
  if(!queue.length)queue.push(...(ordered?tables:shuffle(tables,rng)));
  let n=queue.shift();
  if(out.length&&out.at(-1).table===table&&out.at(-1).n===n&&queue.length){
   const other=queue.shift();queue.push(n);n=other;
  }
  out.push({table,n});
 }
 return out;
}
const phases=[foundations,[3,4],[6,8],[7,9],[11,12],tables,tables,tables];
export const stageTables=level=>[...new Set(phases.slice(0,level).flat())];
export function progression(level,rng=Math.random){
 const focus=phases[level-1],prior=level===1?[]:stageTables(level-1).filter(t=>!focus.includes(t));
 const base=focus.flatMap(t=>shuffle(tables,rng).slice(0,level<=5?4:2).map(n=>({table:t,n})));
 const reminders=prior.length?balanced(prior,Math.max(4,prior.length),rng):[];
 const config={level,format:'ecrit',ops:level<=5?['mul']:level===6?['mul','div']:level===7?['hole']:['mul','div','hole']};
 return shuffle([...base,...reminders],rng).map(({table,n},i)=>task(makeQuestion('mixte',i%2?n:table,i%2?table:n,table,i,config,rng)));
}
export function diagnostic(rng=Math.random){
 const first=shuffle(tables,rng).flatMap(t=>[[t,t<=5?2:3],[t,t===12?11:Math.max(7,t)]]);
 const extra=[[8,12,'div'],[7,8,'div'],[9,12,'ml'],[6,7,'dn'],[8,9,'dd'],[7,9,'mr']];
 return [...first.map(([a,b])=>task({...fact(a,b),activity:'calcul'})),...extra.map(([a,b,form])=>task({...fact(a,b,form),activity:'detecteur'}))];
}
export function generateSeries({activity='mixte',selected=tables,size=10,format='ecrit',ops=['mul','div','hole'],level=4,ordered=false}={},rng=Math.random){
 selected=[...new Set(selected)].filter(t=>tables.includes(t));
 if(!selected.length||!ops.length&&activity==='mixte')return [];
 if(ordered)selected.sort((a,b)=>a-b);
 else selected=shuffle(selected,rng);
 // Each selected livret is represented before a new round.
 const result=[];
 for(const [i,{table,n}] of balanced(selected,size,rng,ordered).entries()){
  const swapped=!ordered&&i%2===1;
  const make=b=>makeQuestion(activity,swapped?b:table,swapped?table:b,table,i,{level,format,ops},rng);
  let q=make(n);
  if(!ordered&&result.at(-1)?.id===q.id){
   q=make(n%12+1);
  }
  result.push(task(q));
 }
 return result;
}
export function memoryDeck(selected,size,mode,rng=Math.random){
 const pool=pairs.filter(([a,b])=>selected.includes(a)||selected.includes(b));
 const source=shuffle(pool,rng),seen=new Set(),cards=[];
 const eq=mode==='equivalent';
 for(let i=0;i<size;i++){
  const div=mode==='div'||mode==='mixte'&&i%2===1;
  const row=source.find(([a,b])=>!seen.has(div?b:a*b));
  if(!row)break;
  const [a,b]=row,value=div?b:a*b;
  seen.add(value);
  const left=div?`${a*b} ÷ ${a}`:`${a} × ${b}`;
  const associated=selected.includes(a)?a:b;
  const right=eq?(value<=12&&i%2===0?`${value*associated} ÷ ${associated}`:`${b} × ${a}`):String(value);
  cards.push({id:i*2,side:'A',value,text:left},{id:i*2+1,side:'B',value,text:right});
 }
 return shuffle(cards,rng);
}
export const fromFact=q=>task({...fact(q.a,q.b,q.form,q.table),activity:q.activity??'mixte'});
export const targeted=(q,count=10,rng=Math.random)=>{
 const related=shuffle(tables.filter(n=>n!==q.b),rng).slice(0,count-1).map(n=>({
  ...fact(q.table,n,q.form,q.table),activity:'mixte'
 }));
 related.splice(Math.min(3,related.length),0,{...fact(q.a,q.b,q.form,q.table),activity:'mixte'});
 return related.map(task);
};
