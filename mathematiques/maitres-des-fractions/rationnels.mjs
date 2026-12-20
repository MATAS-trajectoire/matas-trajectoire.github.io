export const abs=n=>n<0n?-n:n;
export function pgdc(a,b){
 a=abs(BigInt(a));b=abs(BigInt(b));
 while(b)[a,b]=[b,a%b];
 return a;
}
export const ppmc=(a,b)=>!a||!b?0n:abs(BigInt(a)*BigInt(b))/pgdc(a,b);
export function pair(n,d=1){
 n=BigInt(n);d=BigInt(d);
 if(!d)throw RangeError('Le dénominateur doit être non nul.');
 return d<0n?[-n,-d]:[n,d];
}
export function reduce(f){
 const [n,d]=pair(...f),g=pgdc(n,d);
 return [n/g,d/g];
}
export function amplify(f,k){
 const [n,d]=pair(...f);k=BigInt(k);
 if(k<=0n)throw RangeError('Facteur strictement positif attendu.');
 return [n*k,d*k];
}
export function simplify(f,k){
 const [n,d]=pair(...f);k=BigInt(k);
 if(k<=0n||n%k||d%k)throw RangeError('Diviseur commun attendu.');
 return [n/k,d/k];
}
export function compare(a,b){
 const [n,d]=pair(...a),[p,q]=pair(...b),c=n*q-p*d;
 return c<0n?-1:c>0n?1:0;
}
export function calculate(op,a,b){
 const [n,d]=pair(...a),[p,q]=pair(...b);
 if(op==='+')return reduce([n*q+p*d,d*q]);
 if(op==='−')return reduce([n*q-p*d,d*q]);
 if(op==='×')return reduce([n*p,d*q]);
 if(op==='÷')return reduce([n*q,d*p]);
 throw RangeError('Opération inconnue.');
}
export const inverse=f=>reduce([f[1],f[0]]);
export const fraction=f=>pair(...f).join('/');
export const serial=f=>pair(...f).map(Number);
export function decimal(f){
 const [n,d]=reduce(f);
 let remaining=abs(n)%d, digits='',whole=String(abs(n)/d);
 const seen=new Map();
 while(remaining&&!seen.has(remaining)&&digits.length<200){
  seen.set(remaining,digits.length);remaining*=10n;
  digits+=remaining/d;remaining%=d;
 }
 const sign=n<0n?'−':'';
 if(!remaining)return {finite:true,text:sign+whole+(digits?','+digits:'')};
 const start=seen.get(remaining);
 return {finite:false,text:sign+whole+','+(start===undefined?digits+'…':digits.slice(0,start)+'('+digits.slice(start)+')')};
}
export function rounded(f,places){
 const [n,d]=pair(...f),scale=10n**BigInt(places);
 const magnitude=(abs(n)*scale*2n+d)/(2n*d);
 return reduce([n<0n?-magnitude:magnitude,scale]);
}
export const displayNumber=f=>decimal(f).finite?decimal(f).text:fraction(f);
export function parse(raw){
 const text=String(raw??'').trim().replace(/[−–]/g,'-');
 if(!text||text.length>90)return null;
 const compact=text.replace(/\s*\/\s*/g,'/').replace(/([+-])\s+/g,'$1').replace(/\s*%$/,'%');
 const f=compact.match(/^([+-]?\d+)\/([+-]?\d+)$/);
 if(f){if(!BigInt(f[2]))return null;return {form:'fraction',value:pair(f[1],f[2])};}
 const m=compact.match(/^([+-]?)(\d*)(?:[.,](\d+))?(%)?$/);
 if(!m||!(m[2]||m[3]))return null;
 const tail=m[3]??'', absN=BigInt((m[2]||'0')+tail),d=10n**BigInt(tail.length)*(m[4]?100n:1n);
 return {form:m[4]?'percent':m[3]?'decimal':'integer',value:pair(m[1]==='-'?-absN:absN,d)};
}
