import {activities,visuals} from './corpus.mjs';
import {pgdc,ppmc,reduce,compare,calculate,inverse,decimal,rounded,fraction,serial,displayNumber} from './rationnels.mjs';

const opNames={'+':'Addition','−':'Soustraction','×':'Multiplication','÷':'Division'};
const opSkills={'+':'addition','−':'soustraction','×':'multiplication','÷':'division'};
export const operationNames=opNames;
const [sum,sub,mul,div]=['+','−','×','÷'];
const formats={f:'fraction',d:'un nombre décimal',p:'un pourcentage'};
const fromNames={f:'fraction',d:'decimal',p:'percent'};
const notation=(f,k)=>k==='f'?fraction(f):k==='d'?decimal(f).text:decimal(calculate(mul,f,[100,1])).text+' %';
const promptForm=k=>k==='f'?'une fraction':formats[k];
const value=(answer,form='value')=>({kind:'text',answer:serial(answer),form});
const unitLabels={CHF:'CHF',l:'L',km:'km',g:'g',kg:'kg',min:'min'};
export function shuffle(items,random=Math.random){
 const out=[...items];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
const question=(activity,skill,prompt,props={})=>({activity,skill,prompt,...props});
const num=(n,d=1)=>[n,d];
const formatted=(f)=>displayNumber(f);

const contexts=[
 ['part','Dans une classe de {N} élèves, {F} viennent à vélo. Combien viennent à vélo ?',''],
 ['total','Une équipe a trouvé {F} des balises, soit {P} balises. Combien y en a-t-il au total ?',''],
 ['rabais','Un vêtement coûte {N} CHF. Le magasin applique un rabais de {R} %. Quel est le prix final ?','CHF'],
 ['recette','Une recette utilise {F} L de lait pour {N} personnes. Quelle quantité faut-il pour {D} personnes ?','l'],
 ['partage','On partage {F} kg de pommes entre {D} personnes, de façon équitable. Quelle masse reçoit chaque personne ?','kg'],
 ['distance','Un trajet mesure {N} km. On a parcouru {F} du trajet. Quelle distance reste-t-il ?','km'],
 ['mesure','Une bouteille de {F} L contient encore la moitié de sa capacité. Quelle quantité reste-t-il ?','l'],
 ['suite','Un réservoir contient {N} L. On utilise {F} du contenu, puis la moitié du reste. Quel volume reste-t-il ?','l'],
 ['hausse','Une entrée coûte {N} CHF. Son prix augmente de {R} %, puis le nouveau prix baisse de {S} %. Quel est le prix final ?','CHF'],
 ['quantite','Un trajet dure {N} minutes. On a effectué {F} du trajet. Combien de minutes se sont écoulées ?','min']
];
export function problem(type,n,d,k){
 const [id,template,unit]=contexts[type],N=d*k,F=[n,d],P=n*k,R=25,S=20;
 const ratio=[R,100],diff=f=>calculate(sub,[1,1],f);
 const results={
  part:()=>[P,1],total:()=>[N,1],rabais:()=>calculate(mul,[N,1],diff(ratio)),
  recette:()=>calculate(mul,F,[d,N]),partage:()=>calculate(div,F,[d,1]),
  distance:()=>[N-P,1],mesure:()=>calculate(mul,F,[1,2]),suite:()=>[N-P,2],
  hausse:()=>calculate(mul,calculate(mul,[N,1],[100+R,100]),[100-S,100]),quantite:()=>[P,1]
 };
 const process={
  part:`${N} ÷ ${d} × ${n}`,total:`${P} ÷ ${n} × ${d}`,rabais:`${N} × (1 − ${R} ÷ 100)`,
  recette:`${fraction(F)} ÷ ${N} × ${d}`,partage:`${fraction(F)} ÷ ${d}`,
  distance:`${N} − ${N} ÷ ${d} × ${n}`,mesure:`${fraction(F)} × 1/2`,
  suite:`(${N} − ${N} ÷ ${d} × ${n}) ÷ 2`,hausse:`${N} × 1,25 × 0,8`,quantite:`${N} ÷ ${d} × ${n}`
 };
 const answer=serial(reduce(results[id]()));
 const text=template.replace(/\{([A-Z])\}/g,(_,x)=>({N,D:d,P,F:fraction(F),R,S})[x]);
 return {id,text,unit,answer,process:process[id],final:formatted(answer)+(unit?' '+unitLabels[unit]:'')};
}
const shapeList=Object.keys(visuals);

export function generate(activity,level=1,index=0,options={},random=Math.random){
 const pick=a=>a[Math.floor(random()*a.length)];
 const integer=(min,max)=>min+Math.floor(random()*(max-min+1));
 const blind=Boolean(options.blind),guided=!blind&&options.help!=='autonome';
 const variant=options.variant??index;
 const d=integer(3,level<3?8:12);
 const n=integer(1,d-1);
 const improper=options.range==='plus'||options.range!=='moins'&&level>=2&&index%3===2;
 const negative=options.negative==='oui'&&level>=7;
 const repD=options.type==='collection'||options.type==='droite'||options.type==='quadrillage'?d:Math.min(d,10);
 const shapes=level===1?shapeList.slice(0,5):shapeList;
 const type=options.type||shapes[index%shapes.length];
 const represented=improper?repD+integer(1,repD):options.range!=='moins'&&level>=2&&index%7===6?repD:Math.min(n,repD-1);
 const fig={type,d:repD,n:represented,units:Math.ceil(represented/repD),min:0};
 const select=(skill,prompt,entries,answer,props={})=>question(activity,skill,prompt,{kind:'choice',choices:shuffle([...new Set(entries)],random),answer,...props});
 const explainValue=(f)=>`${f[0]} part(s) prise(s) sur ${f[1]} par unité.`;

 if(activity==='oeil'){
  if(options.focus==='termes')return select('termes',index%2?'Quel est le dénominateur ?':'Quel est le numérateur ?',[String(n),String(d),String(n+d)],String(index%2?d:n),{math:fraction([n,d]),explanation:'Le numérateur est au-dessus de la barre, le dénominateur en dessous.'});
  const exact=level<3||index%2===0;
  const prompt=exact?'Écris la fraction correspondant exactement au découpage.':'Écris une fraction équivalente à la quantité représentée.';
  const numerator=represented,denominator=repD,f=[numerator,denominator];
  const props={fig,representation:type,explanation:explainValue(f),expected:fraction(f),format:exact?'exact':'fraction'};
  if(level===1&&guided){
   const distractors=[[denominator,numerator],[Math.abs(denominator-numerator),denominator],
    [numerator,Math.abs(denominator-numerator)],[numerator-1,denominator],[numerator+1,denominator]];
   const alternatives=distractors.filter(([a,b])=>a>=0&&b>0&&compare([a,b],f)!==0).map(fraction);
   return select('lecture','Quelle fraction est représentée ?',[fraction(f),...new Set(alternatives)].slice(0,4),fraction(f),props);
  }
  return question(activity,'production',prompt,{...value(f,exact?'exact':'fraction'),kind:level===2&&guided?'stack':'text',...props});
 }
 if(activity==='peintre'){
  let shape=type;
  if(options.type===undefined&&level>=6&&index%3===1)shape='droite';
  if(shape==='droite'){
   const signed=negative&&index%2?-represented:represented;
   const min=signed<0?-2:0,units=improper||signed<0?2:1;
   return question(activity,'construction','Place la fraction sur la droite.',{kind:'plot',math:fraction([signed,repD]),answer:signed,
    fig:{type:shape,d:repD,units,min},representation:shape,explanation:explainValue([signed,repD])});
  }
  const equivalent=level>=4&&index%3===0&&!improper;
  const target=equivalent?[1,2]:[represented,repD];
  const divisions=equivalent?12:repD;
  const pickCut=level>=2&&guided&&index%3===1&&!equivalent;
  return question(activity,'construction',pickCut?'Choisis le découpage, puis colorie la fraction demandée.':'Colorie la fraction demandée.',
   {kind:'paint',math:fraction(target),answer:equivalent?6:represented,cut:pickCut?[repD-1,repD,repD+1]:null,
    fig:{type:shape,d:divisions,units:Math.ceil(represented/repD),min:0},representation:shape,
    explanation:equivalent?'La moitié de 12 cases correspond à 6 cases.':explainValue([represented,divisions])});
 }
 if(activity==='cameleon'){
  const direction=options.conversion||['fd','df','fp','pf','dp','pd'][index%6];
  const basics=[[1,2],[1,4],[3,4],[1,5],[1,10],[1,100]];
  const pool=level<=2?basics:[[7,20],[13,25],[17,50],[3,8],[9,40],[27,125],[49,100],[3,16]];
  const base=pick(pool),f=improper?[base[0]+base[1],base[1]]:base;
  if(level>=8&&direction==='fd'&&index%3===0){
   const p=pick([[1,3],[2,3],[1,6],[5,9],[4,11]]);
   const answer=serial(rounded(p,2));
   return question(activity,'arrondi','Arrondis la valeur au centième.',{...value(answer,'decimal'),math:fraction(p),conversion:'fd',
    expected:decimal(answer).text,explanation:fraction(p)+' = '+decimal(p).text+' exactement. Les chiffres entre parenthèses se répètent. Au centième : '+decimal(answer).text+'.'});
  }
  const [from,to]=direction;
  if(!options.conversion&&level>=5&&index%6===5){
   const missing=['f','d','p'].filter(k=>k!==from);
   return question(activity,'equivalence','Écris les deux autres écritures de ce nombre.',{
    kind:'convert',answer:serial(f),math:notation(f,from),conversion:missing.map(k=>from+k).join(' + '),
    fields:missing.map(k=>({format:fromNames[k],label:promptForm(k),expected:notation(f,k)})),
    expected:missing.map(k=>notation(f,k)).join(' · '),explanation:fraction(f)+' = '+notation(f,'d')+' = '+notation(f,'p')+'.'
   });
  }
  return question(activity,to==='p'||from==='p'?'pourcentages':'decimaux','Écris sous la forme suivante : '+promptForm(to)+'.',
   {...value(f,fromNames[to]),math:notation(f,from),conversion:direction,expected:notation(f,to),
    explanation:fraction(f)+' = '+notation(f,'d')+' = '+notation(f,'p')+'.'});
 }
 if(activity==='amplifier'){
  const factor=integer(2,6),a=[n,d],b=[n*factor,d*factor];
  const base={math:fraction(a),explanation:`${fraction(a)} = ${fraction(b)} en multipliant les deux termes par ${factor}.`,original:a,factor};
  switch(variant%6){
  case 0:return question(activity,'amplification','Amplifie par '+factor+'.',{...base,...value(b,'exact')});
  case 1:return question(activity,'amplification','Trouve le facteur d’amplification.',{...base,...value([factor,1],'integer'),math:fraction(a)+' = '+fraction(b)});
  case 2:return question(activity,'amplification','Complète le numérateur.',{...base,...value([b[0],1],'integer'),math:fraction(a)+' = …/'+b[1]});
  case 3:return question(activity,'amplification','Complète le dénominateur.',{...base,...value([b[1],1],'integer'),math:fraction(a)+' = '+b[0]+'/…'});
  case 4:return question(activity,'amplification','Écris avec le dénominateur '+b[1]+'.',{...base,...value(b,'exact')});
  default:{
   const other=[[n+factor,d+factor],[n*factor,d],[n,d*factor]].filter(x=>compare(x,a)!==0);
   return question(activity,'equivalence','Sélectionne toutes les fractions équivalentes.',{...base,kind:'multi',
    choices:shuffle([...new Set([fraction(b),fraction([n*(factor+1),d*(factor+1)]),...other.map(fraction)])],random),
    answer:[fraction(b),fraction([n*(factor+1),d*(factor+1)])]});
  }
  }
 }
 if(activity==='irreductible'){
  const factor=level<=2&&index===0?pick([4,6,8]):integer(2,8),a=index%11===10?[0,d*factor]:[n*factor,d*factor],b=serial(reduce(a)),g=Number(pgdc(...a));
  const props={math:fraction(a),original:a,explanation:`PGDC(${a[0]} ; ${a[1]}) = ${g}. En divisant les deux termes par ${g}, on obtient ${fraction(b)}.`};
  if(guided&&level<=2)return question(activity,'simplification','Simplifie jusqu’à obtenir une fraction irréductible.',
   {...props,kind:'simplify',answer:b,semi:level===2,expected:fraction(b)});
  if(level===3&&guided||options.focus==='division-commune')return question(activity,'simplification','Simplifie par '+factor+'.',
   {...props,...value([a[0]/factor,a[1]/factor],'exact'),explanation:'Divise chaque terme par '+factor+'. Tu obtiens '+fraction([a[0]/factor,a[1]/factor])+'.'});
  if(level>=5&&index%4===2)return question(activity,'pgdc','Trouve le PGDC du numérateur et du dénominateur.',{...props,...value([g,1],'integer')});
  if(level>=6&&index%4===3){
   const c=[d,d+1];
   return select('irreductible','Quelle fraction est irréductible ?',[fraction(a),fraction(c),fraction([2*d,2*(d+1)])],fraction(c),
    {explanation:fraction(c)+' a deux termes consécutifs. Leur seul diviseur commun positif est 1.'});
  }
  return question(activity,'irreductible','Écris la fraction irréductible.',{...props,...value(b,'reduced')});
 }
 if(activity==='comparer'){
  const sign=negative&&index%2?-1:1,a=[sign*(improper?n+d:n),d];
  const b=variant%5===0?[sign*(n===d-1?n-1:n+1),d]:variant%5===1?[a[0],d+1]:variant%5===2?[2*a[0],2*a[1]]:variant%5===3?[1,1]:[sign*integer(1,d+1),d+1];
  if(level>=4&&variant%5===3){
   const list=[[n,d+1],[n,d],[n+1,d]],ordered=list.sort(compare);
   if(variant%2)ordered.reverse();
   return question(activity,'comparaison',variant%2?'Range dans l’ordre décroissant.':'Range dans l’ordre croissant.',
    {kind:'order',choices:shuffle(ordered.map(fraction),random),answer:ordered.map(fraction),explanation:'Compare les valeurs deux à deux, puis vérifie le sens du rangement.'});
  }
  if(level>=5&&variant%5===4){
   return select('comparaison','Quelle fraction est strictement comprise entre les deux ?',[fraction([n,d]),fraction([n+1,d]),fraction([2*n+1,2*d])],fraction([2*n+1,2*d]),
    {math:fraction([n,d])+' et '+fraction([n+1,d]),explanation:'Avec le dénominateur '+2*d+', il existe exactement un numérateur entier entre '+2*n+' et '+(2*n+2)+'.'});
  }
  if(level>=6&&variant%5===1){
   const signed=negative?-n:n;
   return question(activity,'comparaison','Place la fraction sur la droite.',{kind:'plot',math:fraction([signed,d]),answer:signed,fig:{type:'droite',d,units:2,min:signed<0?-1:0},
    representation:'droite',explanation:explainValue([signed,d])});
  }
  const c=compare(a,b),common=Number(ppmc(...[a[1],b[1]]));
  return select('comparaison','Choisis le signe de comparaison.',['<','=','>'],c<0?'<':c>0?'>':'=',
   {math:fraction(a)+' ? '+fraction(b),bands:a[0]>=0&&b[0]>=0?[a,b]:null,
    explanation:`Avec le dénominateur commun ${common}, compare ${a[0]*common/a[1]} et ${b[0]*common/b[1]}.`});
 }
 if(activity==='vie'){
  const types=level<=2?[0,1,5,9]:level<6?[0,1,2,3,4,5,6,9]:contexts.map((_,i)=>i);
  const x=problem(types[index%types.length],n,d,integer(3,18));
  const skill=x.id==='part'||x.id==='quantite'?'quantite':'probleme';
  const props={story:x.text,unit:x.unit,expected:x.final,explanation:x.process+' = '+x.final+'.',problem:x.id};
  if(guided&&index%4===1)return select(skill,'Quel calcul permet de répondre ?',[
   x.process,`${d} + ${n}`,`${n} ÷ ${d}`
  ],x.process,{...props,expected:x.process});
  return question(activity,skill,'Résous le problème.',{...value(x.answer),...props});
 }
 return arithmetic(activity,level,index,options,random,{d,n,integer,pick,negative,guided,variant});
}
function arithmetic(activity,level,index,options,random,{d,n,integer,pick,negative,guided,variant}){
 const allowed=options.operations?.length?options.operations:activity==='addition'?[sum,sub]:activity==='multiplier'?[mul]:[div];
 const op=allowed[index%allowed.length];
 const skill=opSkills[op],sign=negative&&index%2?-1:1;
 let a=[sign*(options.range==='plus'?n+d:n),d],b=[options.range==='plus'?d*3+1:integer(1,d-1),options.denoms==='memes'||!options.denoms&&level<=2?d:
  options.denoms==='multiples'?d*2:d+integer(1,4)];
 if(op===sub&&compare(a,b)<0&&!negative)[a,b]=[b,a];
 if([mul,div].includes(op)&&level<=2&&!options.range){
  if(index%2)b=[integer(2,5),1];else a=[integer(2,5),1];
 }
 if(op===div&&level>=3&&variant%5===1){
  const fractionRequired=level>=6;
  const prompt=fractionRequired?'Écris l’inverse sous forme de fraction.':'Écris l’inverse de la fraction.';
  return question(activity,'inverse',prompt,{...value(inverse(b),fractionRequired?'fraction':'value'),math:fraction(b),operation:op,
   explanation:'Échange les deux termes de cette fraction non nulle. Le produit de la fraction et de son inverse vaut 1.'});
 }
 if(level>=8&&variant%3===0){
  const c=pick([[1,2],[2,3],[3,4],[1,5]]);
  if(op===sum||op===sub){
   const answer=calculate(op,calculate(op,a,b),c);
   return question(activity,'priorites','Calcule le résultat sous forme irréductible.',{...value(answer,'reduced'),math:fraction(a)+' '+op+' '+fraction(b)+' '+op+' '+fraction(c),operation:op,
    explanation:'Les opérations ont la même priorité. Calcule de gauche à droite.'});
  }
  const parenthesized=index%2===0;
  const answer=parenthesized?calculate(op,calculate(sum,a,b),c):calculate(sum,a,calculate(op,b,c));
  const math=parenthesized?'('+fraction(a)+' + '+fraction(b)+') '+op+' '+fraction(c):fraction(a)+' + '+fraction(b)+' '+op+' '+fraction(c);
  if(guided&&index%5===0){
   const first=parenthesized?'Addition':opNames[op];
   return question(activity,'priorites','Quelle opération est prioritaire ?', {kind:'choice',math,operation:op,
    choices:shuffle(['Addition',opNames[op]],random),answer:first,explanation:'Traite les parenthèses en premier. En leur absence, la multiplication et la division passent avant l’addition et la soustraction.'});
  }
  return question(activity,'priorites','Calcule le résultat sous forme irréductible.',{...value(answer,'reduced'),math,operation:op,
   explanation:(parenthesized?'Calcule la somme entre parenthèses.':'Calcule en premier '+fraction(b)+' '+op+' '+fraction(c)+'.')+' Le résultat est '+fraction(answer)+'.'});
 }
 const math=fraction(a)+' '+op+' '+fraction(b);
 const result=calculate(op,a,b);
 const common=Number(ppmc(a[1],b[1])),an=a[0]*common/a[1],bn=b[0]*common/b[1];
 const explanation=op===sum||op===sub?
  `${fraction(a)} ${op} ${fraction(b)} = ${an}/${common} ${op} ${bn}/${common} = ${fraction(result)}. Les parts ont la même taille après amplification.`:
  op===mul?`Multiplie les numérateurs entre eux et les dénominateurs entre eux. Simplifie : ${fraction(result)}.`:
  `${fraction(a)} ÷ ${fraction(b)} = ${fraction(a)} × ${fraction(inverse(b))} = ${fraction(result)}.`;
 const props={math,operation:op,a,b,explanation};
 if([sum,sub].includes(op)&&guided&&level>=4&&variant%5===1)
  return question(activity,'ppmc','Trouve le plus petit dénominateur commun (PPMC).',{...props,...value([common,1],'integer'),
   explanation:'Le plus petit multiple commun de '+a[1]+' et '+b[1]+' est '+common+'.'});
 if([sum,sub].includes(op)&&guided&&level>=5&&variant%4===2)
  return question(activity,skill,'Complète les trois étapes.',{...props,kind:'stages',answer:serial(result),common,
   steps:['Un dénominateur commun','Le premier numérateur amplifié','Le second numérateur amplifié','Le résultat']});
 if(op===mul&&guided&&level>=5&&variant%5===1){
  const g=Number(pgdc(a[0],b[1]));
  return question(activity,skill,'Trouve le PGDC du premier numérateur et du second dénominateur.',{...props,...value([g,1],'integer'),
   explanation:g>1?'Tu peux diviser ces deux termes par '+g+' avant de multiplier.':'Ces deux termes ne se simplifient pas entre eux.'});
 }
 return question(activity,skill,'Calcule'+(level>=6?' et donne le résultat sous forme irréductible.':'.'),
  {...props,...value(result,level>=6?'reduced':'value'),bands:[sum,sub].includes(op)&&a[0]>=0&&b[0]>=0?[a,b]:null});
}

const roadmap=[
 [['oeil',3],['peintre',2]],[['oeil',2],['peintre',2],['amplifier',1]],
 [['amplifier',3],['irreductible',2]],[['irreductible',2],['comparer',3]],
 [['cameleon',6],['vie',2]],[['addition',5]],[['multiplier',2],['diviser',2],['vie',1]],
 [['addition',2],['multiplier',1],['diviser',1],['cameleon',1],['vie',1]]
];
const diagnostic=[
 ['oeil',1,0],['oeil',2,1],['oeil',1,2,{focus:'termes'}],['peintre',1,1],['peintre',4,0],
 ['amplifier',2,5],['amplifier',3,0],['irreductible',3,0,{focus:'division-commune'}],['irreductible',5,0],
 ['comparer',3,0],['comparer',4,3],['cameleon',4,0],['cameleon',4,1],['cameleon',4,2],
 ['cameleon',4,5],['addition',3,0],['addition',3,1],['multiplier',3,0],['multiplier',4,0],
 ['diviser',4,0],['diviser',4,1],['vie',3,0],['vie',3,1],['vie',6,7]
];
const signature=q=>JSON.stringify([q.activity,q.skill,q.prompt,q.math,q.story,q.fig,q.answer]);
export function series({activity='oeil',mode='libre',level=1,size=5,filters={},random=Math.random}={}){
 const blind=['diagnostic','ultime'].includes(mode),used=new Set();
 let specs=[];
 if(mode==='diagnostic')specs=diagnostic;
 else if(mode==='parcours')specs=roadmap[level-1].flatMap(([name,count])=>Array.from({length:count},(_,i)=>[
  name,level,level===8&&name==='cameleon'?0:level===8&&['addition','multiplier','diviser'].includes(name)?3+i:level===8&&name==='vie'?8:i,
  level===8?{negative:'oui',operations:name==='addition'?[i%2===0?'+':'−']:undefined}:{}
 ]));
 else if(Object.hasOwn(activities,activity))specs=Array.from({length:size},(_,i)=>[activity,level,i,filters]);
 return specs.map(([a,l,i,o])=>{
  let q;
  for(let attempt=0;attempt<24;attempt++){
   q=generate(a,l,i,{...o,blind},random);
   if(!used.has(signature(q)))break;
  }
  used.add(signature(q));
  return {id:signature(q),activity:a,level:l,steps:[q]};
 });
}
