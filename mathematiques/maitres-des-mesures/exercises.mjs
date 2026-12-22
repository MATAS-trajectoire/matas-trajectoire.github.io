import {families,unit,decimal,compare,convert,positions,explanation,spelling} from './conversion.mjs';
import {estimation,problems} from './banks.mjs';
export const skills={
 voisin:'Convertir entre deux unités voisines',petite:'Convertir vers une unité plus petite',grande:'Convertir vers une unité plus grande',
 placement:'Placer les chiffres dans le tableau',virgule:'Comprendre la position de la virgule',zeros:'Comprendre les zéros de positionnement',
 unite:'Identifier l’unité',comparer:'Comparer des mesures',estimer:'Estimer une grandeur',reparer:'Vérifier une conversion',problemes:'Résoudre un problème'
};
export const levels=['Entiers · unités voisines','Entiers · unités éloignées','Nombres décimaux','Résultat inférieur à une unité','Zéros de positionnement'];
const rotate=(a,i)=>[...a.slice(i%a.length),...a.slice(0,i%a.length)];
const representation=(value,symbol)=>value+' '+symbol;
const base=id=>Math.min(...families[id].units.map(u=>u.power));
function exactMeasure(id,value,symbol){
 const d=decimal(value),power=unit(id,symbol).power;
 return {value:BigInt(d.digits),scale:d.scale-power+base(id)};
}
function solveProblem(id,row){
 const [template,a,u,b,v,op,out,unitInstruction]=row;
 const x=exactMeasure(id,a,u),y=exactMeasure(id,b,v),s=Math.max(x.scale,y.scale,0);
 const left=x.value*10n**BigInt(s-x.scale),right=y.value*10n**BigInt(s-y.scale);
 const quotient=op==='/'||op==='/r';
 const [num,divisor]=op==='/r'?[right,left]:[left,right];
 const n=quotient?num/divisor:op==='+'?left+right:left-right;
 const outPower=out?unit(id,out).power-base(id):0;
 const digits=n.toString(), answer=spelling(digits,digits.length-(quotient?0:s+outPower));
 const detail=quotient?`${op==='/r'?b:a} ${op==='/r'?v:u} ÷ ${op==='/r'?a:b} ${op==='/r'?u:v} après conversion dans une même unité`:
  `${convert(decimal(a),unit(id,u),unit(id,out))} ${out} ${op==='+'?'+':'−'} ${convert(decimal(b),unit(id,v),unit(id,out))} ${out}`;
 return {prompt:template.replace('{a}',representation(a,u)).replace('{b}',representation(b,v))+(out&&unitInstruction!=='sans-consigne'?' Réponds en '+out+'.':''),
  answer,unit:out,kind:'number',explain:`${detail} = ${answer}${out?' '+out:''}.`,family:id,skill:'problemes'};
}
const allowedPair=(from,to,level,direction)=>{
 const jump=from.power-to.power;
 return jump!==0&&(!direction||(direction==='petite'?jump>0:jump<0))&&
 (level!==1||Math.abs(jump)===1)&&(level!==2||Math.abs(jump)>=2)&&(level!==4||jump<0);
};
export function make(id,activity,index,config={}){
 const f=families[id],level=Number(config.level||3),units=f.units.filter(u=>!config.units?.length||config.units.includes(u.symbol));
 const answerType=config.format||'mixte';
 if(activity==='estimer'){
  const entries=estimation[id].filter(([, ,u])=>units.some(x=>x.symbol===u));
  if(!entries.length)return null;
  const [s,number,symbol]=entries[index%entries.length];
  const alternatives=index%2===0&&units.length>=3;
  const d=decimal(number);
  return {family:id,activity,skill:'estimer',kind:'choice',prompt:s+(alternatives?' · Pour le nombre '+number+', choisis l’unité la plus plausible.':' · Choisis l’ordre de grandeur le plus plausible.'),
   answer:alternatives?symbol:number+' '+symbol,
   choices:rotate(alternatives?[symbol,...units.filter(u=>u.symbol!==symbol).sort((a,b)=>Math.abs(b.power-unit(id,symbol).power)-Math.abs(a.power-unit(id,symbol).power)).slice(0,2).map(u=>u.symbol)]:
    [number+' '+symbol,convert(d,{power:2},{power:0})+' '+symbol,convert(d,{power:0},{power:2})+' '+symbol],index),
   explain:`Une mesure d’environ ${number} ${symbol} est plausible dans cette situation. Il s’agit d’un repère.`};
 }
 if(activity==='problemes'){
  const list=problems[id].filter(([, ,u, ,v, ,out])=>[u,v,...(out?[out]:[])].every(s=>units.some(x=>x.symbol===s)));
  return list.length?{...solveProblem(id,list[index%list.length]),activity}:null;
 }
 const pairs=units.flatMap(from=>units.filter(to=>allowedPair(from,to,level,config.direction)).map(to=>[from,to]));
 if(!pairs.length)return null;
 const [from,to]=pairs[index%pairs.length],shift=from.power-to.power;
 const whole=config.numbers==='entiers'||(config.numbers!=='decimaux'&&level<=2);
 const amount=1+Math.floor(index/pairs.length)%98;
 const value=whole?String(level===4?1+amount%Math.min(98,10**Math.abs(shift)-1):amount):level===4?'0,0'+(amount%9+1):level===5?`${amount},00${1+index%9}`:`${amount},${1+index%9}${index%3===0?'0':''}`;
 const d=decimal(value),answer=convert(d,from,to),source=representation(value,from.symbol);
 const correction=`${source} = ${answer} ${to.symbol}. ${explanation(from,to)}`;
 const q={family:id,activity,from:from.symbol,to:to.symbol,value,answer,kind:'number',unit:to.symbol,
  prompt:`Convertis ${source} en ${to.symbol}.`,explain:correction,skill:config.skill==='voisin'?'voisin':config.skill==='zeros'||level===5?'zeros':shift>0?'petite':'grande'};
 if(activity==='tableau')return {...q,kind:'table',skill:'placement',prompt:`Place chaque chiffre de ${source}, puis complète avec les zéros utiles pour lire en ${to.symbol}.`,
  cells:positions(d,from,to,f.units)};
 if(activity==='virgule')return {...q,kind:'comma',skill:'virgule',point:d.digits.length-d.scale+shift,prompt:`Déplace la virgule pour convertir ${source} en ${to.symbol}.`};
 if(activity==='unite'){
  const reverse=index%2===0;
  const symbol=reverse?from.symbol:to.symbol;
  const opts=rotate([symbol,...units.filter(u=>u.symbol!==symbol).slice(0,3).map(u=>u.symbol)],index);
  return {...q,skill:'unite',kind:answerType==='ecrit'||answerType==='mixte'&&index%3===0?'unit':'choice',answer:symbol,
   choices:opts,prompt:`Complète ${value} ${reverse?'…':from.symbol} = ${answer} ${reverse?to.symbol:'…'}.`};
 }
 if(activity==='comparer'){
  const changed=convert(d,from,to),delta=index%3-1;
  const alt=convert(decimal(changed),{power:delta},{power:0});
  const op=['>','=','<'][delta+1];
  if(index%5===3&&delta!==0)return {...q,skill:'comparer',kind:'choice',answer:delta<0?source:representation(alt,to.symbol),
   choices:rotate([source,representation(alt,to.symbol)],index),prompt:'Choisis la plus grande mesure.',explain:`${source} = ${changed} ${to.symbol}. Compare avec ${alt} ${to.symbol}.`};
  if(index%5===4){
   const labels=[source,representation(convert(decimal(changed),{power:1},{power:0}),to.symbol),representation(convert(decimal(changed),{power:-1},{power:0}),to.symbol)];
   const ordered=[labels[2],labels[0],labels[1]],reverse=[...ordered].reverse();
   return {...q,skill:'comparer',kind:'choice',answer:ordered.join(' → '),choices:rotate([ordered.join(' → '),reverse.join(' → '),[labels[0],labels[2],labels[1]].join(' → ')],index),
    prompt:'Classe de la plus petite à la plus grande.',explain:`En ${to.symbol}, on obtient d’abord ${ordered[0]}, puis ${changed} ${to.symbol}, puis ${ordered[2]}.`};
  }
  return {...q,skill:'comparer',kind:'choice',answer:op,choices:['<','=','>'],prompt:`Compare ${source} … ${alt} ${to.symbol}.`,
   explain:`${source} = ${changed} ${to.symbol}. Or ${changed} ${op} ${alt}.`};
 }
 if(activity==='reparer'){
  const variant=index%6;
  if(variant===0)return {...q,skill:'reparer',kind:'choice',answer:'Aucune correction',choices:rotate(['Aucune correction','Conversion à corriger'],index),
   prompt:`${source} = ${answer} ${to.symbol}. Cette égalité doit-elle être corrigée ?`};
  const wrong=convert(d,from,{power:to.power+(variant===1?shift*2:variant===2?1:variant===3?-1:variant===4?2:-2)});
  if(variant===4&&units.some(u=>u.power===to.power+2))return {...q,skill:'reparer',kind:'unit',answer:to.symbol,
   prompt:`Corrige seulement l’unité : ${source} = ${answer} ${units.find(u=>u.power===to.power+2).symbol}.`};
  if(variant===5){
   const move=shift>0?'Multiplier':'Diviser',contrary=shift>0?'Diviser':'Multiplier';
   const right=move+' par '+10**Math.abs(shift);
   return {...q,skill:'reparer',kind:'choice',answer:right,choices:rotate([right,contrary+' par '+10**Math.abs(shift),move+' par '+10**(Math.abs(shift)+1)],index),
    prompt:`${source} = ${wrong} ${to.symbol} est faux. Quelle opération convient ?`};
  }
  return {...q,skill:'reparer',prompt:`Corrige le résultat : ${source} = ${wrong} ${to.symbol}.`};
 }
 return q;
}
export function valid(task,answer){
 if(task.kind==='choice')return answer===task.answer;
 if(task.kind==='unit')return unit(task.family,String(answer??'').trim())?.symbol===task.answer;
 if(task.kind==='table'){
  return task.cells.every(cell=>String(answer?.[cell.power]??'')===cell.digit||cell.pad&&answer?.[cell.power]==='0');
 }
 if(task.kind==='comma')return answer===task.point;
 const text=String(answer??'').trim(),parts=text.match(/^([0-9]+(?:[.,][0-9]+)?)\s*([A-Za-z]+)?$/);
 if(!parts||parts[2]&&(!task.unit||unit(task.family,parts[2])?.symbol!==task.unit))return false;
 const parsed=decimal(parts[1]);
 return Boolean(parsed&&compare(parsed,decimal(task.answer))===0);
}
export const steps=[
 ['Je découvre les unités',['estimer'],1],['Je comprends le tableau',['tableau'],1],
 ['Je convertis des nombres entiers',['convertir'],1],['Je maîtrise la virgule',['virgule','convertir'],4],
 ['Je compare et je complète',['comparer','unite'],3],['Je repère les pièges',['reparer'],5],
 ['Je deviens maître des mesures',['convertir','virgule','problemes'],3]
];
export function series(config,sequence,mode){
 const ids=config.family==='mixte'?Object.keys(families):[config.family];
 const activities=mode==='diagnostic'?['estimer','tableau','virgule','convertir','unite','comparer','reparer','problemes']:
  mode==='parcours'?steps[config.step][1]:config.activity==='mixte'?['convertir','unite','comparer','reparer','problemes']: [config.activity];
 const size=mode==='diagnostic'?24:config.count;
 const found=[],seen=new Set();
 const slots=ids.flatMap(id=>activities.map(a=>[id,a]));
 for(let round=0;found.length<size&&round<240;round++){
  for(const [id,a] of slots){
   if(found.length>=size)break;
   const options=mode==='diagnostic'?{level:a==='convertir'?1:3}:config;
   const q=make(id,a,sequence*157+round*17+slots.findIndex(([family,activity])=>family===id&&activity===a)*13,options);
   if(!q||seen.has(q.prompt)||config.skill&&q.skill!==config.skill)continue;
   seen.add(q.prompt);found.push(q);
  }
 }
 return found;
}
