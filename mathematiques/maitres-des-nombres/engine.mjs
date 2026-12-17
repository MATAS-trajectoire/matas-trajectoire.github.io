export const rules={
 2:'Le dernier chiffre est pair.',
 3:'La somme des chiffres est divisible par 3.',
 4:'Le nombre formé par les deux derniers chiffres est divisible par 4.',
 5:'Le nombre se termine par 0 ou 5.',
 6:'Le nombre est divisible par 2 et par 3.',
 8:'Le nombre formé par les trois derniers chiffres est divisible par 8.',
 9:'La somme des chiffres est divisible par 9.',
 10:'Le nombre se termine par 0.',
 25:'Le nombre se termine par 00, 25, 50 ou 75.',
 100:'Le nombre se termine par 00.'
};
export const criteria=Object.keys(rules).map(Number);
const natural=n=>Number.isSafeInteger(n)&&n>=0;
export function prime(n){
 if(!natural(n)||n<2)return false;
 for(let d=2;d<=n/d;d++)if(n%d===0)return false;
 return true;
}
export function factors(n){
 if(!natural(n)||n<2)throw RangeError('Entier supérieur ou égal à 2 attendu');
 const list=[];
 for(let d=2;d<=n/d;d++)while(n%d===0){list.push(d);n/=d;}
 if(n>1)list.push(n);
 return list;
}
export function divisors(n){
 if(!natural(n)||n<1)throw RangeError('Entier positif attendu');
 const list=[];
 for(let d=1;d<=n/d;d++)if(n%d===0){list.push(d);if(d!==n/d)list.push(n/d);}
 return list.sort((a,b)=>a-b);
}
export const digits=n=>Array.from(String(n),Number);
const sum=n=>digits(n).reduce((a,b)=>a+b,0);
export function divisible(n,d){
 if(!natural(n))return false;
 switch(d){
  case 2:return n%10%2===0;
  case 3:case 9:return sum(n)%d===0;
  case 4:return n%100%4===0;
  case 5:return n%10===0||n%10===5;
  case 6:return divisible(n,2)&&divisible(n,3);
  case 8:return n%1000%8===0;
  case 10:return n%10===0;
  case 25:case 100:return n%100%d===0;
  default:return false;
 }
}
const supers='⁰¹²³⁴⁵⁶⁷⁸⁹';
export function written(list,powers=false){
 if(!powers)return list.join(' × ');
 const counts=new Map();
 for(const n of list)counts.set(n,1+(counts.get(n)??0));
 return [...counts].map(([n,k])=>String(n)+(k>1?String(k).split('').map(c=>supers[c]).join(''):'')).join(' × ');
}
export function checkProduct(input,n,format='any'){
 if(!natural(n)||n<2)return {ok:false,key:'decomposition'};
 const source=String(input).trim().replace(/\s+/g,'').replace(/[xX*·]/g,'×')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,s=>'^'+Array.from(s,c=>supers.indexOf(c)).join(''));
 if(!source||source.length>120||!/^\d+(\^\d+)?(×\d+(\^\d+)?)*$/.test(source))
  return {ok:false,key:'notation',detail:'Écris les facteurs avec × ou *, et les exposants avec ^, par exemple 2^3.'};
 const seen=new Set();
 let value=1n, hasExponent=false, repeated=false;
 for(const chunk of source.split('×')){
  const [raw,exp='1']=chunk.split('^'), p=Number(raw), e=Number(exp);
  if(!natural(p)||p<2||p>500||!prime(p)){
   return {ok:false,key:'decomposition',detail:p<2?'Tous les facteurs doivent être premiers.':p<=500&&natural(p)?
    p+' est composé et peut encore être décomposé en '+written(factors(p))+'.':'Vérifie la valeur de chaque facteur.'};
  }
  if(!Number.isInteger(e)||e<1||e>9)return {ok:false,key:'powers',detail:'Vérifie l’exposant de chaque facteur.'};
  if(seen.has(p))repeated=true;
  seen.add(p);hasExponent||=chunk.includes('^');
  value*=BigInt(p)**BigInt(e);
 }
 if(value!==BigInt(n))return {ok:false,key:hasExponent?'powers':'decomposition',detail:'Le produit vaut '+value+' au lieu de '+n+'.'};
 if(format==='powers'&&repeated)return {ok:false,key:'powers',detail:'Regroupe les occurrences d’un même facteur en une seule puissance.'};
 if(format==='expanded'&&hasExponent)return {ok:false,key:'powers',detail:'Écris chaque facteur autant de fois que l’indique son exposant.'};
 return {ok:true};
}
export const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
export function shuffle(values,rng=Math.random){
 const copy=[...values];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy;
}
export const equalSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
export const missing=(mask,d)=>range(0,9).filter(x=>divisible(Number(mask.replace('_',x)),d));
export function factOptions(n){
 const correct=factors(n).filter((x,i,a)=>a.indexOf(x)===i);
 return shuffle([...correct,...shuffle([2,3,5,7,11,13,17,19].filter(x=>n%x!==0)).slice(0,Math.max(0,4-correct.length))]);
}
export function sieveSteps(limit){
 const open=new Set(range(2,limit)),steps=[{kind:'one',expected:[1]}];
 for(let p=2;p*p<=limit;p++){
  if(!open.has(p))continue;
  steps.push({kind:'pivot',expected:[p]});
  open.delete(p);
  const group=[...open].filter(n=>n%p===0);
  if(group.length)steps.push({kind:'multiples',p,expected:group});
  group.forEach(n=>open.delete(n));
 }
 if(open.size)steps.push({kind:'finish',expected:[...open]});
 return steps;
}
export function explainNumber(n,d){
 let work;
 if(d===3||d===9)work=digits(n).join(' + ')+' = '+sum(n);
 else if(d===6)work='Dernier chiffre '+n%10+' et somme des chiffres '+sum(n);
 else if(d===4||d===8||d===25||d===100)work='Fin du nombre '+String(n).slice(d===8?-3:-2);
 else work='Dernier chiffre '+n%10;
 return work+'. '+n+(divisible(n,d)?' est':' n’est pas')+' divisible par '+d+'.';
}
export function explainPrime(n){
 if(n===1)return '1 ne possède qu’un seul diviseur positif.';
 if(prime(n))return n+' a exactement deux diviseurs positifs distincts, 1 et '+n+'.';
 const p=factors(n)[0];
 return n+' = '+p+' × '+n/p+'.';
}
const sample=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const limits={prime:[30,100,200],factor:[30,100,500],div:[200,2000,9999]};
const types=['yes','multi','find','digit','match'];
export function generate(config,index=0,issue=null){
 const {activity,level,aid}=config, limit=limits[activity]?.[level-1];
 if(activity==='prime'){
  const count=Math.min([6,9,12][level-1],config.maxCards??12);
  const tricky=issue==='one'?[1,2]:issue==='odd'?[9,15,21]:issue==='composite'?[49,77,91]:
   [[1,2,9,25],[1,2,49,91],[1,2,121,143]][level-1];
  const fixed=[...new Set(tricky.filter(n=>n<=limit))];
  const p=shuffle(range(2,limit).filter(n=>prime(n)&&!fixed.includes(n))).slice(0,level+1);
  const filler=shuffle(range(2,limit).filter(n=>!prime(n)&&!fixed.includes(n))).slice(0,count-fixed.length-p.length);
  const values=shuffle([...fixed,...p,...filler]);
  return {kind:'prime',prompt:'Sélectionne tous les nombres premiers.',options:values,expected:values.filter(prime)};
 }
 if(activity==='factor'){
  const wantPrime=config.format!=='alternate'&&index%5===4;
  const pool=range(2,limit).filter(n=>prime(n)===wantPrime&&
   (config.format!=='alternate'||new Set(factors(n)).size<factors(n).length));
  const n=pool[sample(0,pool.length-1)], format=config.format==='alternate'?(index%2?'expanded':'powers'):'any';
  return {kind:'factor',n,aid,format};
 }
 const choices=config.criteria;
 const d=choices[index%choices.length];
 const type=(config.types??types)[index%(config.types??types).length];
 const n=sample(10,limit);
 if(type==='yes')return {kind:type,n,d,options:[true,false],expected:[divisible(n,d)],prompt:n+' est-il divisible par '+d+' ?'};
 if(type==='multi'){
  const options=choices;
  return {kind:type,n,options,expected:options.filter(d=>divisible(n,d)),prompt:'Sélectionne les diviseurs de '+n+' parmi les nombres proposés.'};
 }
 if(type==='find'){
  const base=sample(1,Math.max(1,Math.floor((limit-15)/d)))*d;
  const options=shuffle([base,base-1,base+1,base+3+(d===3?1:0)].filter((v,i)=>i===0||(v>0&&v<=limit&&!divisible(v,d))));
  for(const k of range(2,15))if(options.length<4&&!options.includes(base+k)&&!divisible(base+k,d))options.push(base+k);
  return {kind:type,d,options:shuffle(options),expected:[base],prompt:'Quel nombre est divisible par '+d+' ?'};
 }
 if(type==='digit'){
  const value=sample(2,Math.floor(limit/d))*d, s=String(value), k=sample(1,s.length-1);
  const mask=s.slice(0,k)+'_'+s.slice(k+1);
  return {kind:type,d,mask,expected:missing(mask,d),prompt:'Complète '+mask+' pour obtenir un multiple de '+d+'. Écris un chiffre possible.'};
 }
 return {kind:'match',d,options:shuffle([d,...shuffle(criteria.filter(x=>x!==d)).slice(0,3)]),expected:[d],
  prompt:'À quel diviseur correspond ce critère ?',clue:rules[d]};
}
export function series(config,issue=null,omit=null){
 const out=[];
 const seen=new Set(omit?[signature(omit)]:[]);
 for(let i=0;i<config.count*40&&out.length<config.count;i++){
  const q=generate(config,i,issue),key=signature(q);
  if(!seen.has(key)){out.push(q);seen.add(key);}
 }
 return out;
}
const signature=q=>JSON.stringify(q.kind==='prime'?q.options.slice().sort((a,b)=>a-b):q.kind==='factor'?[q.n,q.format]:[q.kind,q.n,q.d,q.mask,q.expected]);
export function assess(q,value){
 const ok=q.kind==='digit'?q.expected.includes(value[0]):equalSet(value,q.expected);
 if(ok)return {ok:true};
 if(q.kind==='prime'){
  const key=value.includes(1)?'one':value.some(n=>!prime(n)&&n>1&&n%2===1&&n%3!==0&&n%5!==0)?'composite':
   !value.includes(2)&&q.expected.includes(2)||value.some(n=>n>1&&n%2===1&&!prime(n))?'odd':'composite';
  return {ok:false,key,hint:key==='one'?'Combien de diviseurs distincts le nombre 1 possède-t-il ?':'Un entier impair peut avoir des diviseurs autres que 1 et lui-même.',
   detail:q.options.filter(n=>value.includes(n)!==q.expected.includes(n)).map(explainPrime).join(' ')};
 }
 const missed=q.kind==='multi'?q.options.filter(n=>value.includes(n)!==q.expected.includes(n)):[];
 const d=q.d??missed[0];
 return {ok:false,key:'div-'+d,keys:missed.map(n=>'div-'+n),hint:q.kind==='match'?'Repère quels chiffres la règle te demande d’examiner.':q.kind==='multi'?
  'Vérifie chaque critère séparément.':rules[d],
  detail:q.kind==='digit'?'Les chiffres possibles sont '+q.expected.join(', ')+'.':
  q.kind==='match'?rules[d]+' C’est le critère de '+d+'.':
  q.kind==='multi'?q.options.filter(n=>value.includes(n)!==q.expected.includes(n)).map(k=>explainNumber(q.n,k)).join(' '):
  q.kind==='find'&&value.length?explainNumber(value[0],d)+' '+explainNumber(q.expected[0],d):explainNumber(q.n??q.expected[0],d)};
}
