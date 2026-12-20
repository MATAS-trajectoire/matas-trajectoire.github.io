import {parse,compare,pgdc,fraction,decimal,reduce,calculate} from './rationnels.mjs';
import {generate,series} from './generator.mjs';
export {activities} from './corpus.mjs';
export {series};
export const reasons={
 inversion:'Je confonds le numérateur et le dénominateur.',
 complements:'Je compte les parts non colorées.',
 decoupage:'Je cherche le découpage demandé.',
 equivalent:'J’ai obtenu une fraction équivalente encore simplifiable.',
 denominateurs:'J’additionne ou je soustrais les dénominateurs.',
 inverse:'Je cherche quelle fraction inverser.',
 facteur:'Je cherche le facteur commun aux deux termes.',
 format:'Je cherche la forme demandée.',
 signe:'Je vérifie le signe du résultat.',
 arrondi:'Je dois vérifier l’arrondi.',
 simplification:'Je cherche un diviseur commun.',
 ordre:'Je dois vérifier l’ordre de mes choix.'
};
const unitTable={
  CHF:{CHF:[1,1],fr:[1,1],ct:[1,100],centimes:[1,100]},
  l:{l:[1,1],ml:[1,1000],cl:[1,100],dl:[1,10]},
  km:{km:[1,1],m:[1,1000]},
  kg:{kg:[1,1],g:[1,1000]},
  min:{min:[1,1],s:[1,60],h:[60,1]}
};
const fail=(q,cause=q.skill,message='')=>({ok:false,problems:[cause],message});
const success={ok:true,problems:[]};
const sameSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&a.every(x=>b.includes(x));
function parseUnit(text,unit){
 const raw=String(text??'').trim();
 if(!unit)return parse(raw);
 const match=raw.match(/^(.*?)(?:\s*)([\p{L}]+)\.?$/u);
 if(!match)return parse(raw);
 const entry=Object.entries(unitTable[unit]??{}).find(([key])=>key.toLowerCase()===match[2].toLowerCase());
 const result=parse(match[1]);
 return entry&&result?{...result,value:calculate('×',result.value,entry[1])}:null;
}
const exactForm=(f,a)=>BigInt(f[0])===a[0]&&BigInt(f[1])===a[1];
export function grade(q,given){
 if(given?.unknown===true)return {ok:false,unknown:true,problems:[q.skill]};
 if(q.kind==='choice')return given===q.answer?success:diagnose(q,given);
 if(q.kind==='plot')return given===q.answer?success:fail(q);
 if(q.kind==='multi')return sameSet(given,q.answer)?success:fail(q);
 if(q.kind==='order')return Array.isArray(given)&&given.length===q.answer.length&&given.every((x,i)=>x===q.answer[i])?success:fail(q,'ordre');
 if(q.kind==='paint'){
  const picked=given?.picked??[];
  if(given?.cut!==q.fig.d)return fail(q,'decoupage','Vérifie le nombre de parts égales dans chaque unité.');
  return picked.length===q.answer&&new Set(picked).size===picked.length&&picked.every(i=>Number.isInteger(i)&&i>=0&&i<q.fig.units*q.fig.d)?success:fail(q);
 }
 if(q.kind==='simplify')return Array.isArray(given?.current)&&given.history?.length&&exactForm(q.answer,given.current.map(BigInt))?success:fail(q,'simplification');
 if(q.kind==='convert'){
  const result=q.fields.map((f,i)=>grade({...q,kind:'text',form:f.format},given?.[i]));
  const locked=result.map(a=>a.ok);
  return locked.every(Boolean)?success:{...fail(q,'equivalence',result.find(x=>!x.ok)?.message),locked};
 }
 if(q.kind==='stages'){
  const [d,a,b,c]=(given??[]).map(parse);
  const fits=d?.form==='integer'&&d.value[0]>0n&&d.value[0]%BigInt(q.a[1])===0n&&d.value[0]%BigInt(q.b[1])===0n;
  const first=fits&&a?.form==='integer'&&a.value[0]===BigInt(q.a[0])*d.value[0]/BigInt(q.a[1]);
  const second=fits&&b?.form==='integer'&&b.value[0]===BigInt(q.b[0])*d.value[0]/BigInt(q.b[1]);
  const last=c&&compare(c.value,q.answer)===0;
  const locked=[fits,first,second,last].map(Boolean);
  return locked.every(Boolean)?success:{...fail(q,!fits?'ppmc':!first||!second?'amplification':q.skill),locked};
 }
 const written=q.kind==='stack'&&Array.isArray(given)?given.join('/'):given;
 const parsed=parseUnit(written,q.unit);
 if(!parsed)return fail(q,'format','Relis la saisie. Le dénominateur doit être non nul.');
 if(compare(parsed.value,q.answer)!==0)return diagnose(q,written,parsed);
 if(q.form==='exact'&&(parsed.form!=='fraction'||!exactForm(q.answer,parsed.value))){
  return fail(q,'decoupage','Ta fraction a la bonne valeur. La consigne impose ici le découpage ou la transformation exacte.');
 }
 if(q.form==='reduced'&&(parsed.form!=='fraction'||pgdc(...parsed.value)!==1n)){
  return fail(q,'equivalent','La valeur est correcte. Écris-la sous forme de fraction irréductible, avec /1 si nécessaire.');
 }
 // Les anciennes séries sauvegardées imposaient la forme même sous la consigne générale.
 const fractionRequired=q.form==='fraction'&&!(q.skill==='inverse'&&q.prompt==='Écris l’inverse de la fraction.');
 if(fractionRequired&&parsed.form!=='fraction'||q.form==='integer'&&parsed.form!=='integer'||
  q.form==='decimal'&&!['integer','decimal'].includes(parsed.form)||q.form==='percent'&&parsed.form!=='percent')
  return fail(q,'format','La valeur est correcte. Respecte l’écriture demandée dans la consigne.');
 return success;
}
function diagnose(q,given,parsed=parse(given)){
 const p=parsed?.value;
 if(p&&q.fig&&q.activity==='oeil'){
  const {n,d}=q.fig;
  if(n&&compare(p,[d,n])===0)return fail(q,'inversion','Le dénominateur compte les parts d’une unité. Le numérateur compte les parts prises.');
  if(d>n&&compare(p,[d-n,d])===0)return fail(q,'complements','Compte les parts colorées.');
 }
 if(p&&q.a&&q.b&&['+','−'].includes(q.operation)){
  const k=q.operation==='+'?1:-1,n=q.a[0]+k*q.b[0],d=q.a[1]+k*q.b[1];
  if(d&&compare(p,[n,d])===0)return fail(q,'denominateurs','Les dénominateurs indiquent la taille des parts. Mets les fractions au même dénominateur avant le calcul.');
 }
 if(p&&q.a&&q.b&&q.operation==='÷'&&compare(p,calculate('×',q.a,q.b))===0)
  return fail(q,'inverse','Pour diviser, multiplie par l’inverse du diviseur.');
 if(p&&q.original&&q.factor&&q.form==='exact'){
  const [n,d]=q.original,k=q.factor;
  if([[n*k,d],[n,d*k],[n+k,d+k]].some(a=>compare(a,p)===0))return fail(q,'facteur','Applique le même facteur multiplicatif aux deux termes.');
 }
 if(p&&q.answer&&Array.isArray(q.answer)&&q.answer[0]!==0&&compare(p,[-q.answer[0],q.answer[1]])===0)return fail(q,'signe','Vérifie le signe du résultat.');
 return fail(q);
}
export function expected(q){
 if(q.expected!==undefined)return q.expected;
 if(q.kind==='paint')return q.answer+' parts sur '+q.fig.d+' par unité';
 if(q.kind==='plot')return fraction([q.answer,q.fig.d]);
 if(q.kind==='choice')return q.answer;
 if(q.kind==='multi'||q.kind==='order')return q.answer.join(' · ');
 if(q.form==='integer')return String(q.answer[0]);
 if(q.form==='decimal')return decimal(q.answer).text;
 return fraction(q.answer);
}
export function describe(q,given){
 if(given?.unknown)return 'Je ne sais pas';
 if(q.kind==='paint')return (given?.picked?.length??0)+' part(s), '+(given?.cut??'—')+' part(s) par unité';
 if(q.kind==='plot')return fraction([given??0,q.fig.d]);
 if(q.kind==='simplify')return given?.current?fraction(given.current):'—';
 if(Array.isArray(given))return given.join(q.kind==='stack'?'/':' · ');
 return String(given??'');
}
export function explain(q,result){return [result?.message,q.explanation].filter(Boolean).join(' ');}
export function remediation(problem){
 const used=new Set(),tasks=[];
 const variant={equivalent:0,simplification:0,denominateurs:0,inverse:0,facteur:0,ppmc:1}[problem.skill];
 const activity=problem.skill==='ppmc'?'addition':problem.activity;
 const level=problem.skill==='equivalent'?Math.max(4,problem.level):problem.skill==='ppmc'?Math.max(4,problem.level):problem.level;
 for(let i=0;i<80&&tasks.length<5;i++){
  const blind=tasks.length>=2;
  const q=generate(activity,level,i,{blind,variant,conversion:problem.conversion?.split(' + ')[0],type:problem.representation,operations:problem.operation?[problem.operation]:undefined});
  const id=JSON.stringify([q.prompt,q.math,q.story,q.fig,q.answer]);
  if(used.has(id)||JSON.stringify([q.prompt,q.math,q.story,q.fig])===JSON.stringify(problem.context))continue;
  used.add(id);tasks.push({id,activity,level,steps:[q]});
 }
 return tasks;
}
export const divisors=f=>{
 const g=Number(pgdc(...f));
 return Array.from({length:g-1},(_,i)=>i+2).filter(d=>g%d===0);
};
export const isIrreducible=f=>compare(f,reduce(f))===0&&pgdc(...f)===1n;
