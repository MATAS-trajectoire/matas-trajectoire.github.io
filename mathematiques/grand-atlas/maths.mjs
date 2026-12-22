import {valid as validMeasure} from '../maitres-des-mesures/exercises.mjs';
export function gcd(a,b){
 a=Math.abs(a);b=Math.abs(b);
 while(b)[a,b]=[b,a%b];
 return a;
}
export const lcm=(a,b)=>a/gcd(a,b)*b;
export function sum(n,d,p,e){
 const den=lcm(d,e), num=n*(den/d)+p*(den/e);
 return {num,den,n1:n*(den/d),n2:p*(den/e),g:gcd(num,den)};
}
export const minus=x=>String(x).replace(/-/g,'−');
const normal=s=>String(s??'').trim().replace(/[−–]/g,'-').replace(/\s+/g,'').replace(/,/g,'.').toLowerCase();
function rational(s){
 const z=normal(s);
 let m=z.match(/^([+-]?\d{1,10})\/([+-]?\d{1,10})$/);
 if(m&&BigInt(m[2]))return {n:BigInt(m[1]),d:BigInt(m[2]),fraction:true};
 m=z.match(/^([+-]?)(\d{1,10})(?:\.(\d{1,8}))?$/);
 if(!m)return null;
 return {n:BigInt(m[1]+m[2]+(m[3]??'')),d:10n**BigInt(m[3]?.length??0),fraction:false};
}
function developed(s){
 const z=normal(s).replace(/(\d)[*×·]x/g,'$1x');
 const m=z.match(/^([+-]?\d{0,6})x([+-]\d{1,6})$/);
 const r=z.match(/^([+-]?\d{1,6})([+-]\d{0,6})x$/);
 const coef=value=>value==='-'?-1:value==='+'||value===''?1:Number(value);
 return m?[coef(m[1]),Number(m[2])]:r?[coef(r[2]),Number(r[1])]:null;
}
export function grade(q,value){
 if(q.kind==='measure')return validMeasure({...q,kind:'number'},value);
 let z=normal(value);
 const suffix=z.match(/(chf|cm|m)$/)?.[1];
 if(suffix){
  if(suffix!==q.unit)return false;
  z=z.slice(0,-suffix.length);
 }
 const target=q.answer;
 if(q.kind==='choice'||q.kind==='text')return normal(target)===normal(value);
 if(q.kind==='developed'){
  const parsed=developed(value);
  return Boolean(parsed&&parsed[0]===target[0]&&parsed[1]===target[1]);
 }
 if(q.kind==='root'){
  const m=z.match(/^(?:([1-9]\d{0,3})[×*]?)?(?:√(\d{1,8})|sqrt\((\d{1,8})\))$/);
  if(m&&Number(m[1]??1)**2*Number(m[2]??m[3])===target)return true;
  const x=rational(z);
  return Boolean(x&&x.n*x.d>=0n&&x.n*x.n===BigInt(target)*x.d*x.d);
 }
 const x=rational(z);
 if(!x||q.kind==='fraction'&&!x.fraction)return false;
 if(q.kind==='multiple')return x.n>0n&&x.d===1n&&x.n%BigInt(target)===0n;
 if(q.kind==='round')return !x.fraction&&x.n*100n===BigInt(target)*x.d;
 const [n,d]=Array.isArray(target)?target:[target,1];
 if(x.n*BigInt(d)!==x.d*BigInt(n))return false;
 return !q.irreducible||(x.fraction&&x.d>0n&&gcd(Number(x.n),Number(x.d))===1);
}
export function outsideSquare(a,b,inside){
 let dx=b[1]-a[1],dy=a[0]-b[0];
 if(dx*(inside[0]-a[0])+dy*(inside[1]-a[1])>0){dx=-dx;dy=-dy;}
 return [a,b,[b[0]+dx,b[1]+dy],[a[0]+dx,a[1]+dy]];
}
