const family=(name,symbols,extra=[],width=1)=>({name,standard:symbols,width,units:[
 ...extra.map(([symbol,power])=>({symbol,power})),
 ...symbols.map((symbol,i)=>({symbol,power:(3-i)*width}))
]});
export const families={
 longueur:family('Longueurs',['km','hm','dam','m','dm','cm','mm']),
 masse:family('Masses',['kg','hg','dag','g','dg','cg','mg'],[['t',6],['q',5]]),
 capacite:family('Capacités',['kL','hL','daL','L','dL','cL','mL']),
 aire:family('Aires',['km²','hm²','dam²','m²','dm²','cm²','mm²'],[['ha',4],['a',2],['ca',0]],2),
 volume:family('Volumes',['km³','hm³','dam³','m³','dm³','cm³','mm³'],[],3)
};
families.pont={name:'Volumes et capacités',standard:families.volume.standard,width:3,units:[
 ...families.volume.units.map(u=>({...u,side:'cube'})),
 ...families.capacite.units.map(u=>({...u,power:u.power-3,side:'litre'}))
]};
const normalized=symbol=>String(symbol??'').trim().toLowerCase().replace(/\^?2$/,'²').replace(/\^?3$/,'³');
export const unit=(id,symbol)=>families[id]?.units.find(u=>normalized(u.symbol)===normalized(symbol));
const grouping=/^[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3})+(?:[,.][0-9]+)?$/;
export const formatted=value=>{const [integer,decimals]=String(value).split(',');return integer.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(decimals===undefined?'':','+decimals);};
export function decimal(value){
 const raw=String(value??'').trim();
 const source=grouping.test(raw)?raw.replace(/[ \u00a0\u202f]/g,''):raw;
 const m=source.match(/^([0-9]{1,56})(?:[,.]([0-9]{1,56}))?$/);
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
export function positions(value,from,to,units,width=1){
 const initial=value.digits.length-value.scale;
 const start=from.power+initial-1,end=from.power-value.scale;
 const high=Math.max(start,from.power,to.power,...units.map(u=>u.power+width-1));
 const low=Math.min(end,from.power,to.power,...units.map(u=>u.power));
 return Array.from({length:high-low+1},(_,i)=>{
  const power=high-i, digit=value.digits[start-power];
  const pad=digit===undefined&&power>=Math.min(end,to.power)&&power<=Math.max(start,to.power);
  return {power,symbol:units.find(u=>u.power===power)?.symbol??'',digit:digit??(pad?'0':''),pad,from:power===from.power,to:power===to.power};
 });
}
export function explanation(from,to,width=1){
 const change=from.power-to.power;
 if(!change)return `1 ${from.symbol} = 1 ${to.symbol}. La valeur numérique reste la même.`;
 const larger=change>0?from:to, smaller=change>0?to:from;
 const factor=formatted(10n**BigInt(Math.abs(change)));
 const steps=width>1&&change%width===0? ` ${Math.abs(change)/width} changement(s) d’unité, soit ${Math.abs(change)} positions décimales.` : '';
 return `1 ${larger.symbol} = ${factor} ${smaller.symbol}. De ${from.symbol} à ${to.symbol}, ${change>0?'multiplie':'divise'} par ${factor}. La grandeur reste identique.${steps}`;
}
