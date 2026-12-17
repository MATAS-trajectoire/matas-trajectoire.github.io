import {range,shuffle,divisors,factors,written,equalSet,checkProduct} from './engine.mjs';

const positive=n=>Number.isSafeInteger(n)&&n>0;
function positiveList(values){
 if(!values.length||!values.every(positive))throw RangeError('Entiers strictement positifs attendus');
}
export function pgdc(...values){
 positiveList(values);
 return values.reduce((a,b)=>{while(b)[a,b]=[b,a%b];return a;});
}
export function ppmc(...values){
 positiveList(values);
 return values.reduce((a,b)=>{
  const value=(a/pgdc(a,b))*b;
  if(!Number.isSafeInteger(value))throw RangeError('Résultat hors de la plage des entiers exacts');
  return value;
 });
}
export function multiples(n,limit){
 positiveList([n]);
 return range(1,Math.floor(limit/n)).map(i=>n*i);
}
export const commonDivisors=values=>divisors(pgdc(...values));
export const exponentMap=n=>n===1?{}:Object.fromEntries([...new Set(factors(n))].map(p=>[p,factors(n).filter(x=>x===p).length]));
export function selectedExponents(values,method){
 const maps=values.map(exponentMap), primes=[...new Set(maps.flatMap(map=>Object.keys(map).map(Number)))].sort((a,b)=>a-b);
 return Object.fromEntries(primes.flatMap(p=>{
  const count=Math[method==='ppmc'?'max':'min'](...maps.map(map=>map[p]??0));
  return count?[[p,count]]:[];
 }));
}
export const label=method=>method==='ppmc'?'PPMC':'PGDC';
export const formatFactors=n=>n===1?'1':written(factors(n),true);
const joined=values=>values.length===3?values[0]+', '+values[1]+' et '+values[2]:values.join(' et ');
const pos=n=>Math.floor(Math.random()*n);
export const commonModes=[['visual','Découverte visuelle'],['guided','Recherche guidée'],['factors','Facteurs premiers'],
 ['decompose','Décomposer soi-même'],['free','Calcul autonome'],['context','Problèmes concrets'],['mixed','Série mixte'],['compare','Comparer les deux calculs']];
export const huntModes=[['both','Multiples et diviseurs'],['multiples','Multiples'],['divisors','Diviseurs'],['common','Multiples et diviseurs communs'],['open','Production écrite']];
export const issueText={
 'hunt-multiple':'Repérer les multiples','hunt-divisor':'Repérer les diviseurs','hunt-language':'Distinguer multiple et diviseur',
 'hunt-cmultiple':'Repérer les multiples communs','hunt-cdivisor':'Repérer les diviseurs communs',
 'common-method':'Choisir entre PPMC et PGDC','common-ppmc':'Trouver le plus petit multiple positif commun',
 'common-pgdc':'Trouver le plus grand diviseur commun','common-union':'Conserver tous les facteurs premiers présents',
 'common-intersection':'Conserver les facteurs premiers communs','common-powers':'Choisir les exposants',
 'common-compute':'Calculer le produit final','common-context':'Interpréter la réponse dans la situation'
};
export const issueHints={
 'hunt-multiple':'Un multiple s’obtient en multipliant par un entier. Compare le reste de chaque division.',
 'hunt-divisor':'Un diviseur doit partager le nombre sans reste. Pense aux deux facteurs de chaque produit.',
 'hunt-language':'Dans 101 × 3 = 303, 303 est un multiple de 101 et 101 est un diviseur de 303.',
 'hunt-cmultiple':'Teste chaque nombre proposé avec les deux nombres de départ.',
 'hunt-cdivisor':'Un diviseur commun doit diviser chacun des nombres de départ sans reste.',
 'common-method':'Repère si tu cherches une première rencontre ou le plus grand partage possible sans reste.',
 'common-ppmc':'Vérifie que ta réponse est un multiple positif de chaque nombre. Cherche ensuite le plus petit.',
 'common-pgdc':'Vérifie que ta réponse divise chaque nombre sans reste. Cherche ensuite le plus grand.',
 'common-union':'Pour le PPMC, garde aussi les facteurs présents dans une seule décomposition.',
 'common-intersection':'Pour le PGDC, garde uniquement les facteurs présents dans chaque décomposition.',
 'common-powers':'Compare les exposants colonne par colonne. Pour le PPMC on prend le maximum, pour le PGDC le minimum des facteurs communs.',
 'common-compute':'Calcule chaque puissance puis multiplie les résultats.',
 'common-context':'Relis ce que représente le nombre trouvé. Divise chaque quantité par le nombre de groupes pour obtenir le contenu d’un groupe.'
};
const mark=(prompt,expected,key,extra={})=>({prompt,expected,key,...extra});
function parseList(value){
 const text=String(value??'').trim();
 if(!/^\d+(?:(?:\s+|\s*[,;]\s*)\d+)*$/.test(text))return null;
 const list=text.split(/[\s,;]+/).map(Number);
 return list.every(Number.isSafeInteger)&&new Set(list).size===list.length?list:null;
}
function ruleCheck(list,step){
 if(!list)return false;
 const {values,property,count}=step.rule;
 if(list.length!==count)return false;
 return list.every(n=>property==='multiple'?n%values[0]===0:
  property==='divisor'?n>0&&values[0]%n===0:n>0&&values.every(v=>n%v===0));
}
export function assessCommon(step,value){
 if(step.product){
  const result=step.product===1?{ok:String(value).trim()==='1'}:checkProduct(value,step.product);
  return {...result,key:'decomposition',hint:'Vérifie les facteurs premiers et leur produit.',detail:'Décomposition attendue · '+formatFactors(step.product)};
 }
 if(step.fields){
  const wrong=step.fields.filter(({id,answer})=>String(value[id]??'').trim()===''||Number(value[id])!==answer);
  return {ok:!wrong.length,key:step.key,keys:[...new Set(wrong.map(f=>f.key??step.key))],hint:issueHints[step.key],detail:step.fields.map(f=>f.label+' = '+f.answer).join(' · ')};
 }
 const list=Array.isArray(value)?value:parseList(value);
 const ok=step.rule?ruleCheck(list,step):list!==null&&equalSet(list,step.expected);
 const correct=step.expected.map(x=>x===true?'Oui':x===false?'Non':x).join(', ')||'Aucun';
 let detail=step.detail??'Réponse possible · '+correct+'.';
 if(!ok&&list?.length===1&&typeof list[0]==='number'&&step.values){
  const n=list[0],valid=step.key==='common-ppmc'?n>0&&step.values.every(v=>n%v===0):
   step.key==='common-pgdc'?n>0&&step.values.every(v=>v%n===0):false;
  if(valid)detail=n+(step.key==='common-ppmc'?' est un multiple commun, mais il en existe un plus petit. ':' est un diviseur commun, mais il en existe un plus grand. ')+detail;
 }
 if(!ok&&step.explainItems&&list){
  const mismatches=step.options.filter(n=>list.includes(n)!==step.expected.includes(n));
  if(mismatches.length)detail=mismatches.map(n=>step.explainItems[n]).join(' ')+' '+detail;
 }
 return {ok,key:step.key,hint:issueHints[step.key],detail};
}
const words={multiple:'multiples',divisor:'diviseurs',cmultiple:'multiples positifs communs',cdivisor:'diviseurs communs'};
function hunt(type,values,index,open=false,level=1){
 const [a,b]=values;
 const expected=type==='multiple'?multiples(a,a*8):type==='divisor'?divisors(a):
  type==='cmultiple'?multiples(ppmc(a,b),ppmc(a,b)*4):commonDivisors(values);
 const key='hunt-'+type;
 const prompt=type.startsWith('c')?words[type]+' de '+joined(values):words[type]+' de '+a;
 if(open){
  const count=type==='multiple'?(index%2?3:1):1;
  const all=type==='cdivisor'||type==='divisor'&&index%2===0;
  const rule=all?null:{values,property:type,count};
  const answer=all?expected:expected.slice(0,count);
  const question=all?'Écris tous les '+prompt+'.':count===3?'Écris trois '+prompt+' distincts.':
   'Écris '+(type==='cmultiple'?'un multiple positif commun de '+joined(values):type==='multiple'?'un multiple de '+a:'un diviseur de '+a)+'.';
  return mark(question,answer,key,{rule,entry:'list'});
 }
 const candidateMax=type.includes('multiple')?Math.max(...expected)+4:Math.min(250,a*2+3);
 const take=Math.max(3,(level===3?12:10)-expected.length);
 const involved=type.startsWith('c')?values:[a];
 const isMultiple=type.endsWith('multiple');
 const acceptable=n=>involved.every(v=>isMultiple?n%v===0:v%n===0);
 const possible=[...new Set([...involved,...expected.flatMap(n=>[n-1,n+1]),...range(1,candidateMax)])]
  .filter(n=>n>0&&!acceptable(n));
 const commonOnly=type.startsWith('c')?shuffle(possible.filter(n=>involved.some(v=>isMultiple?n%v===0:v%n===0))).slice(0,2):[];
 const decoys=[...commonOnly,...shuffle(possible.filter(n=>!commonOnly.includes(n))).slice(0,take-commonOnly.length)];
 const displayed=shuffle([...expected,...decoys]);
 const explainItems=Object.fromEntries(displayed.map(n=>{
  const divisions=involved.map(v=>{
   const [numerator,denominator]=isMultiple?[n,v]:[v,n];
   return numerator%denominator===0?numerator+' ÷ '+denominator+' = '+numerator/denominator:
    numerator+' ÷ '+denominator+' donne un reste de '+numerator%denominator;
  });
  return [n,divisions.join(' et ')+'.'];
 }));
 return mark('Sélectionne '+(type.endsWith('multiple')?'les ':'tous les ')+prompt+' parmi les cartes.',expected,key,{options:displayed,multi:true,explainItems,values});
}
function vocabulary(values,index){
 const [a,b]=values;
 const left=index%2?a*b:a, right=index%2?a:a*b;
 const multiple=index%4<2;
 const dividend=multiple?left:right, divisor=multiple?right:left;
 return mark(left+(multiple?' est-il un multiple de ':' est-il un diviseur de ')+right+' ?', [dividend%divisor===0],
  'hunt-language',{options:[true,false],detail:dividend+' ÷ '+divisor+(dividend%divisor===0?' = '+dividend/divisor+'.':' donne un reste de '+dividend%divisor+'.')});
}
const templates={
 ppmc:[
  (a,b)=>'Deux bus partent ensemble. Ils passent toutes les '+a+' et '+b+' minutes. Dans combien de minutes repasseront-ils ensemble ?',
  (a,b)=>'Deux alarmes sonnent ensemble, puis toutes les '+a+' et '+b+' minutes. Dans combien de minutes sonneront-elles ensemble ?',
  (a,b)=>'Deux lampes clignotent ensemble puis toutes les '+a+' et '+b+' secondes. Dans combien de secondes se retrouveront-elles ?',
  (a,b)=>'Deux roues partent ensemble du repère et font un tour en '+a+' et '+b+' secondes. Après combien de secondes reviendront-elles ensemble au repère ?',
  (a,b)=>'Deux formats contiennent '+a+' ou '+b+' cartes par paquet. Quelle est la plus petite quantité positive de cartes qu’on peut emballer avec l’un ou l’autre format, en paquets complets ?'
 ],
 pgdc:[
  (a,b)=>'On dispose de '+a+' crayons rouges et '+b+' crayons bleus. Quel est le plus grand nombre de sachets identiques qu’on peut faire sans reste ?',
  (a,b)=>'On veut répartir '+a+' figures et '+b+' jetons dans des pochettes identiques sans reste. Combien de pochettes au maximum ?',
  (a,b)=>'Deux rubans mesurent '+a+' cm et '+b+' cm. Quelle est la longueur maximale des morceaux égaux, en centimètres, sans chute ?',
  (a,b)=>'On partage '+a+' ballons et '+b+' cônes entre le plus d’équipes possible, avec le même matériel par équipe et sans reste. Combien d’équipes ?',
  (a,b)=>'Un rectangle mesure '+a+' cm sur '+b+' cm. Quel est le côté des plus grands carrés identiques qui le recouvrent exactement, en centimètres ?'
 ]
};
function caseValues(config,index,style){
 const pairs=[[4,6],[6,9],[8,12],[5,7],[6,12],[9,9],[4,10],[3,7],[6,8],[2,5],[1,8],[3,4],[2,3],[5,10]];
 const count=config.arity===3&&['free','factors','decompose'].includes(style)?3:2;
 if(style==='visual'||style==='guided'){
  const extras=range(2,10).flatMap(a=>range(a,12).filter(b=>ppmc(a,b)/a<=8&&ppmc(a,b)/b<=8).map(b=>[a,b]));
  return shuffle([...pairs,...extras])[0];
 }
 const special=[[1,15],[7,11],[12,12],[6,24],[24,36],[48,60],[18,24],[8,27]];
 if(count===2&&index%3===0)return shuffle(special)[0];
 if(count===3&&index%3===0)return shuffle([[4,6,10],[8,12,18],[1,12,18],[7,9,11],[6,6,12]])[0];
 const limit=[20,45,75][config.level-1]??45, scale=1+pos(config.level+1);
 return range(1,count).map(()=>Math.min(limit,scale*(2+pos(Math.floor(limit/scale)-1))));
}
function numeric(values,method,key='common-'+method,prompt='Calcule le '+label(method)+' de '+joined(values)+'.'){
 const n=(method==='ppmc'?ppmc:pgdc)(...values);
 return mark(prompt,[n],key,{values,entry:'number',detail:label(method)+'('+values.join(' ; ')+') = '+n+'.'});
}
function commonSteps(values,method,style,index,ultimate=false){
 const result=(method==='ppmc'?ppmc:pgdc)(...values);
 const final=numeric(values,method);
 if(style==='free')return [final];
 if(style==='context'||style==='mixed'){
  const template=index%5, problem=templates[method][template](...values);
  const unit=method==='ppmc'?['minutes','minutes','secondes','secondes','cartes'][template]:
   ['sachets','pochettes','cm','équipes','cm'][template];
  const step={...final,prompt:'Calcule la réponse en '+unit+'.',context:problem,detail:final.detail+' Réponse · '+result+' '+unit+'.'};
  const verify=method==='pgdc'&&template===0&&!ultimate?[mark('Indique le contenu de chaque sachet.',[],'common-context',
   {context:problem,fields:[{id:'red',label:'Crayons rouges',answer:values[0]/result},{id:'blue',label:'Crayons bleus',answer:values[1]/result}]})]:[];
  const choose=style==='mixed'?[mark('Choisis le calcul adapté à la situation.',[label(method)],'common-method',
   {context:problem,options:['PPMC','PGDC'],detail:'Cette situation se résout avec le '+label(method)+'.'})]:[];
  return [...choose,step,...verify];
 }
 if(style==='visual'){
  const visual=method==='ppmc'?{type:'lines',values,limit:result*2}:{type:'lists',values};
  const common=method==='pgdc'?commonDivisors(values):null;
  if(common)return [mark('Sélectionne les diviseurs communs.',common,'hunt-cdivisor',
   {visual,options:[...new Set(values.flatMap(divisors))].sort((a,b)=>a-b),multi:true}),
   {...final,prompt:'Choisis le plus grand diviseur commun.',visual,showCommon:true,options:common,entry:null}];
  return [{...final,prompt:'À quel nombre les lignes se rejoignent-elles pour la première fois ?',visual,
   options:shuffle([...new Set([result,result*2,...values,result+1])]).slice(0,5),entry:null}];
 }
 if(style==='guided'){
  const listSteps=values.map(v=>{
   if(method==='ppmc')return mark('Écris les '+result/v+' premiers multiples positifs de '+v+'.',multiples(v,result),'hunt-multiple',
    {entry:'list',context:'Nombres de départ · '+values.join(' et ')});
   const lower=divisors(v).filter(d=>d<=v/d);
   return mark('Complète les paires de facteurs de '+v+'.',lower,'hunt-divisor',
    {fields:lower.map(d=>({id:'d'+d,label:v+' = '+d+' ×',answer:v/d}))});
  });
  const visual=method==='ppmc'?{type:'lines',values,limit:result}:{type:'lists',values};
  return [...listSteps,{...final,visual}];
 }
 const maps=selectedExponents(values,method);
 const all=[...new Set(values.flatMap(v=>Object.keys(exponentMap(v)).map(Number)))];
 const expected=Object.keys(maps).map(Number);
 const visual={type:'factors',values};
 const factorsStep=mark(method==='ppmc'?'Sélectionne tous les facteurs premiers présents.':'Sélectionne uniquement les facteurs premiers communs.',
  expected,method==='ppmc'?'common-union':'common-intersection',{visual,options:all,multi:true,
   detail:expected.length?'Facteurs à conserver · '+expected.join(', ')+'.':'Aucun facteur premier commun. Le PGDC vaut 1.'});
 const exponents=expected.length?[mark('Indique l’exposant à retenir pour chaque facteur.',[],'common-powers',
  {visual,fields:expected.map(p=>({id:'p'+p,label:'Exposant de '+p,answer:maps[p]}))})]:[];
 const produce=style==='decompose'?values.map(v=>mark('Décompose '+v+' en facteurs premiers.',[],'decomposition',{product:v,entry:'product'})):[];
 return [...produce,factorsStep,...exponents,{...final,key:'common-compute',hint:issueHints['common-compute'],context:'Produit à calculer · '+formatFactors(result)}];
}
export function commonQuestion(config,index){
 const {activity,topic='both',method='visual'}=config;
 if(activity==='hunt'){
  const pool=topic==='multiples'?['multiple','cmultiple']:topic==='divisors'?['divisor','cdivisor']:
   topic==='common'?['cmultiple','cdivisor']:topic==='open'?['multiple','divisor','cmultiple','cdivisor']:
   ['multiple','divisor','language','cmultiple','cdivisor','open'];
  const type=config.targetType??pool[index%pool.length];
  const values=caseValues(config,index,'visual');
  const step=type==='language'?vocabulary(values,index):hunt(type==='open'?['multiple','divisor','cmultiple','cdivisor'][Math.floor(index/6)%4]:type,
   values,index,topic==='open'||type==='open'||config.open,config.level);
  return {kind:'common',steps:[step],values};
 }
 const style=config.ultimate&&method!=='mixed'?(method==='context'?'context':'free'):method;
 const operation=activity==='mixed'||style==='mixed'?(config.targetKey==='common-context'?'pgdc':index%2?'pgdc':'ppmc'):activity;
 const values=caseValues(config,index,style);
 if(style==='compare'){
  const [a,b]=values;
  return {kind:'common',values,compare:true,steps:[mark('Calcule le PPMC et le PGDC des mêmes nombres.',[],'common-compute',
   {visual:{type:'factors',values},fields:[
    {id:'ppmc',label:'PPMC',answer:ppmc(a,b),key:'common-ppmc'},
    {id:'pgdc',label:'PGDC',answer:pgdc(a,b),key:'common-pgdc'}
   ]})]};
 }
 let steps=commonSteps(values,operation,style,config.targetKey==='common-context'?0:index,config.ultimate);
 if(config.targetKey){
  const matching=steps.filter(x=>x.key===config.targetKey);
  if(matching.length)steps=matching;
  else return null;
 }
 return {kind:'common',steps,values,operation,result:(operation==='ppmc'?ppmc:pgdc)(...values)};
}
export const isCommon=id=>['hunt','ppmc','pgdc','mixed'].includes(id);
export function commonSeries(config,omit=[]){
 const signature=q=>JSON.stringify([q.operation,q.values?.slice().sort((a,b)=>a-b),q.steps?.map(s=>[s.prompt,s.context])]);
 const oldValues=new Set(omit.filter(q=>q?.values).map(q=>q.values.slice().sort((a,b)=>a-b).join(',')));
 const seen=new Set(omit.filter(q=>q?.steps).map(signature)), out=[];
 for(let i=0;i<config.count*100&&out.length<config.count;i++){
  const q=commonQuestion(config,i+(config.offset??0));
  if(!q)continue;
  const key=signature(q);
  if(seen.has(key)||oldValues.has(q.values.slice().sort((a,b)=>a-b).join(',')))continue;
  seen.add(key);out.push(q);
 }
 return out;
}
export function reviewConfig(key,previous){
 const target=key.replace('hunt-','');
 if(key.startsWith('hunt-'))return {activity:'hunt',targetType:target,open:target!=='language',count:1,level:2};
 const existing=previous?.operation??'ppmc';
 if(key==='common-method'||key==='common-context')return {activity:'mixed',method:'mixed',targetKey:key,count:1,level:2,offset:existing==='pgdc'?1:0};
 const activity=key==='common-pgdc'||key==='common-intersection'?'pgdc':key==='common-ppmc'||key==='common-union'?'ppmc':existing;
 const method=['common-union','common-intersection','common-powers','common-compute'].includes(key)?'factors':'free';
 return {activity,method,targetKey:key,count:1,level:2};
}
