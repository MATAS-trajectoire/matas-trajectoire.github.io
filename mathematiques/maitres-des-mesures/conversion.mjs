const family=(name,symbols,extra=[])=>({name,standard:symbols,units:[
 ...extra.map(([symbol,power])=>({symbol,power})),
 ...symbols.map((symbol,i)=>({symbol,power:3-i}))
]});
export const families={
 longueur:family('Longueurs',['km','hm','dam','m','dm','cm','mm']),
 masse:family('Masses',['kg','hg','dag','g','dg','cg','mg'],[['t',6],['q',5]]),
 capacite:family('Capacités',['kL','hL','daL','L','dL','cL','mL'])
};
export const unit=(id,symbol)=>families[id]?.units.find(u=>id==='capacite'?u.symbol.toLowerCase()===symbol?.toLowerCase():u.symbol===symbol);
export function decimal(value){
 const m=String(value??'').trim().match(/^([0-9]{1,28})(?:[,.]([0-9]{1,28}))?$/);
 if(!m)return null;
 return {digits:m[1]+(m[2]??''),scale:m[2]?.length??0};
}
export function spelling(digits,point,trim=true){
 const left=(point>0?digits.slice(0,point):'').padEnd(Math.max(0,point),'0')||'0';
 const right='0'.repeat(Math.max(0,-point))+digits.slice(Math.max(point,0));
 if(!trim)return left+(right?','+right:'');
 const a=left.replace(/^0+(?=\d)/,''),b=right.replace(/0+$/,'');
 return a+(b?','+b:'');
}
export function compare(a,b){
 const scale=Math.max(a.scale,b.scale);
 const x=BigInt(a.digits)*10n**BigInt(scale-a.scale);
 const y=BigInt(b.digits)*10n**BigInt(scale-b.scale);
 return x===y?0:x<y?-1:1;
}
export function convert(value,from,to){
 return spelling(value.digits,value.digits.length-value.scale+from.power-to.power);
}
export function positions(value,from,to,units){
 const initial=value.digits.length-value.scale;
 const start=from.power+initial-1,end=from.power-value.scale;
 const high=Math.max(start,from.power,to.power,...units.map(u=>u.power));
 const low=Math.min(end,from.power,to.power,...units.map(u=>u.power));
 return Array.from({length:high-low+1},(_,i)=>{
  const power=high-i, digit=value.digits[start-power];
  const pad=digit===undefined&&power>=Math.min(end,to.power)&&power<=Math.max(start,to.power);
  return {power,symbol:units.find(u=>u.power===power)?.symbol??'',digit:digit??(pad?'0':''),pad,from:power===from.power,to:power===to.power};
 });
}
export function explanation(from,to){
 const change=from.power-to.power;
 if(!change)return 'Les unités sont identiques. La valeur numérique reste la même.';
 const larger=change>0?from:to, smaller=change>0?to:from;
 const factor=10**Math.abs(change);
 return `1 ${larger.symbol} = ${factor} ${smaller.symbol}. De ${from.symbol} à ${to.symbol}, ${change>0?'multiplie':'divise'} par ${factor}. La grandeur reste identique.`;
}
