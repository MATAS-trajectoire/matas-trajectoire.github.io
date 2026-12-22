import {mesureId} from './mesure-fiches.mjs';
import {make as makeMeasure,skills as measureSkills} from '../maitres-des-mesures/exercises.mjs';
import {sum,lcm,minus} from './maths.mjs';
export const skills={
 ...Object.fromEntries(Object.entries(measureSkills).map(([id,label])=>['mesure-'+id,[label,'Repère les deux unités et le nombre de positions entre elles.']])),
 direction:['Sens du déplacement','Un ajout négatif signifie un déplacement à gauche.'],
 distance:['Somme et signes','Pars du premier nombre ; le second détermine le déplacement.'],
 missing:['Terme manquant','Le déplacement est la différence entre l’arrivée et le départ.'],
 common:['Dénominateurs communs','Cherche un entier divisible par chacun des deux dénominateurs.'],
 amplify:['Amplification','Multiplie le haut et le bas par le même entier.'],
 fraction:['Addition des parts','Additionne les numérateurs une fois les parts de même taille.'],
 'fraction-denominators':['Addition des dénominateurs','Les dénominateurs donnent la taille des parts. Garde le découpage commun et additionne uniquement leurs nombres.'],
 simplify:['Fraction irréductible','Divise les deux termes par un même diviseur jusqu’à leur rendre 1 comme seul diviseur commun.'],
 distribute:['Facteur et termes','Multiplie le facteur extérieur par chacun des termes.'],
 negative:['Produit et signes','Conserve le signe de chaque terme avant de multiplier.'],
 linear:['Critère de proportionnalité','Vérifie que le même multiplicateur fonctionne pour toutes les quantités.'],
 price:['Passage à l’unité','Divise le total par la quantité pour trouver le prix unitaire.'],
 hypotenuse:['Reconnaître l’hypoténuse','Cherche le côté qui ne touche pas le sommet de l’angle droit.'],
 square:['Carrés et racines','Calcule les carrés, puis la racine carrée pour obtenir une longueur.'],
 leg:['Côté de l’angle droit','Soustrais le carré du côté connu du carré de l’hypoténuse.']
};
const frac=(n,d)=>n+'/'+d;
const signed=x=>x>=0?'+'+x:minus(x);
const money=x=>(x/100).toFixed(2).replace('.',',');
const poly=(a,b)=>minus(a)+'x '+(b<0?'−':'+')+' '+Math.abs(b);
export function make(id,type,i,measureSkill){
 const family=mesureId(id);
 if(family){
  const requested=measureSkill?.replace('mesure-','');
  const direction=['petite','grande'].includes(requested)?requested:'';
  const task=makeMeasure(family,'convertir',i+type*11,{level:requested==='zeros'?5:Math.max(1,type+1),direction})||
   makeMeasure(family,'convertir',i+type*11,{level:3,direction});
  return {...task,kind:'measure',topic:id,type,id:id+':'+type+':'+i,skill:'mesure-'+task.skill,display:task.answer};
 }
 const a=2+i%12,b=1+Math.floor(i/12)%13,c=2+Math.floor(i/156)%13;
 let fields,skill;
 const set=(prompt,answer,explain,kind='number',opts={})=>{fields={prompt,answer,explain,kind,...opts};};
 if(id==='relatifs'){
  const start=a-8,step=b-7,finish=start+step;
  const expression=minus(start)+' + ('+signed(step)+')';
  if(type===0){skill='direction';set('Départ '+minus(start)+'. Déplacement '+signed(step)+'. Dans quel sens va-t-on ?',step<0?'À gauche':step>0?'À droite':'Sur place','Le signe de '+signed(step)+' indique le sens.','choice',{choices:['À gauche','Sur place','À droite']});}
  if(type===1){skill='distance';set('Choisis la somme de '+expression+'.',String(finish),'On arrive à '+minus(finish)+'.','choice',{choices:[finish-1,finish,finish+1].map(String)});}
  if(type===2){skill='distance';set('Déplace le curseur jusqu’au point d’arrivée après '+expression+'.',finish,'La somme donne le point d’arrivée '+minus(finish)+'.','number',{range:[-20,20]});}
  if(type===3){skill='missing';set('Complète '+minus(start)+' + … = '+minus(finish)+'.',step,minus(finish)+' − ('+minus(start)+') = '+minus(step)+'.');}
  if(type===4){skill='distance';set('Calcule '+expression+'.',finish,expression+' = '+minus(finish)+'.');}
 }else if(id==='fractions'){
  const d=2+(a%9),e=2+(b%9),n=1+c%7,p=1+a%7;
  const r=sum(n,d,p,type===0?d:e), target=[r.num,r.den];
  if(type===0){skill='fraction';set('Calcule '+frac(n,d)+' + '+frac(p,d)+' en donnant une fraction.',target,'Le dénominateur reste '+d+'. Le numérateur devient '+(n+p)+'.','fraction',{mistake:[n+p,d+d]});}
  if(type===1){skill='common';set('Donne un dénominateur commun positif à '+frac(n,d)+' et '+frac(p,e)+'.',lcm(d,e),'Un dénominateur commun est '+lcm(d,e)+'. Ses multiples positifs conviennent aussi.','multiple');}
  if(type===2){skill='amplify';set('Complète '+frac(n,d)+' = …/'+(d*b)+'.',n*b,'Le numérateur et le dénominateur sont tous deux multipliés par '+b+'.');}
  if(type===3){skill='fraction';set('Calcule '+frac(n,d)+' + '+frac(p,e)+'.',target,frac(r.n1,r.den)+' + '+frac(r.n2,r.den)+' = '+frac(...target)+'.','number',{mistake:[n+p,d+e]});}
  if(type===4){skill='simplify';set('Rends '+frac(r.num*b*2,r.den*b*2)+' irréductible.',[r.num/r.g,r.den/r.g],'Divise les deux termes par '+(r.g*b*2)+' pour obtenir '+frac(r.num/r.g,r.den/r.g)+'.','number',{irreducible:true});}
 }else if(id==='distributivite'){
  const factor=type===4?-a:a, constant=type>=3?-c:c;
  if(type===0){skill='distribute';set('Dans '+a+'('+b+'x + '+c+'), quel nombre multiplie chacun des termes ?',a,'Le facteur extérieur est '+a+'.');}
  if(type===1){skill='distribute';set('Calcule '+a+' × ('+b+' + '+c+') en distribuant.',a*(b+c),a+' × '+b+' + '+a+' × '+c+' = '+a*(b+c)+'.');}
  if(type>=2){skill=type===4?'negative':'distribute';set('Développe '+minus(factor)+'('+poly(b,constant)+').',[factor*b,factor*constant],'Chaque terme reçoit le facteur '+minus(factor)+' : '+poly(factor*b,factor*constant)+'.','developed');}
 }else if(id==='proportionnalite'){
  const k=(a+1)*25,q=b+1,f=c+1;
  if(type===0){skill='linear';const fixed=i%2?0:c;set('Chaque article coûte '+money(k)+' CHF. Frais fixes : '+fixed+' CHF. Le total est-il proportionnel à la quantité ?',fixed?'Non':'Oui',fixed?'Les frais fixes changent le rapport entre total et quantité.':'Le prix total est toujours le produit par le prix unitaire.','choice',{choices:['Oui','Non']});}
  if(type===1){skill='price';set(q+' objets coûtent '+money(k*q)+' CHF ensemble. Complète le tableau : quel prix pour '+f+' objets, au même prix unitaire ?',[k*f,100],money(k)+' CHF par article, donc '+money(k*f)+' CHF.');}
  if(type===2){skill='price';set(q+' cahiers coûtent '+money(k*q)+' CHF. Quel est le prix d’un cahier en CHF ?',[k,100],money(k*q)+' ÷ '+q+' = '+money(k)+' CHF.');}
  if(type===3){skill='price';set('À '+money(k)+' CHF pièce, combien d’articles coûtent '+money(k*q)+' CHF ?',q,money(k*q)+' ÷ '+money(k)+' = '+q+'.');}
  if(type===4){skill='linear';set('Chaque badge coûte '+money(k)+' CHF. Le retrait en magasin est gratuit. Combien paient trois équipes qui achètent chacune '+q+' badges ?',[3*k*q,100],3*q+' badges à '+money(k)+' CHF valent '+money(3*k*q)+' CHF.');}
 }else{
  const r=a*a+b*b;
  if(type===0){skill='hypotenuse';const letter=['A','B','C'][a%3];set('ABC est rectangle en '+letter+'. Identifie l’hypoténuse.',['BC','AC','AB'][a%3],'C’est le côté opposé à '+letter+'.','choice',{choices:['AB','AC','BC']});}
  if(type===1){skill='square';set('ABC est rectangle en A. Quelle égalité est garantie par le théorème ?', 'BC² = AB² + AC²','BC est opposé à l’angle droit.','choice',{choices:['AB² = AC² + BC²','BC² = AB² + AC²','BC = AB + AC']});}
  if(type===2){skill='square';set('Les côtés de l’angle droit mesurent '+a+' et '+b+' cm. Donne l’hypoténuse exacte en cm. Tu peux utiliser √ ou sqrt( ).',r,'L’hypoténuse vaut √('+a+'² + '+b+'²) = √'+r+' cm.','root');}
  if(type===3){skill='leg';const h=a+b;set('L’hypoténuse mesure '+h+' cm et un côté de l’angle droit '+a+' cm. Quelle est la longueur exacte de l’autre côté ? Tu peux utiliser √ ou sqrt( ).',h*h-a*a,'Le carré recherché vaut '+h+'² − '+a+'² = '+(h*h-a*a)+'. Prends la racine.','root');}
  if(type===4){skill='square';set('Une échelle s’appuie au sommet d’un mur vertical de '+a+' m. Son pied est à '+b+' m du mur, sur un sol horizontal. Quelle est sa longueur, arrondie au centième de mètre ?',Math.round(Math.sqrt(r)*100),'La longueur est √'+r+' m, soit environ '+money(Math.round(Math.sqrt(r)*100))+' m.','round');}
 }
 if(id==='pythagore'&&type>=2)fields.unit=type===4?'m':'cm';
 if(id==='proportionnalite'&&[1,2,4].includes(type))fields.unit='chf';
 const labels={developed:poly,multiple:String,root:x=>Number.isInteger(Math.sqrt(x))?String(Math.sqrt(x)):'√'+x,round:money};
 const display=Array.isArray(fields.answer)?(fields.kind==='developed'?poly(...fields.answer):frac(...fields.answer)):(labels[fields.kind]??String)(fields.answer);
 return {id:id+':'+type+':'+i,topic:id,type,skill,...fields,display};
}
export function series(id,mode,sequence,skill){
 const count=mode==='verify'?4:5;
 const types=[0,1,2,3,4].filter(type=>(!skill||make(id,type,0).skill===(skill==='fraction-denominators'?'fraction':skill))&&(mode!=='verify'||make(id,type,0).kind!=='choice'||skill));
 const pool=types.length?types:[2,3,4];
 return Array.from({length:count},(_,k)=>{
  const type=pool[k%pool.length], index=(sequence*19+k*17+(mode==='verify'?375:0))%1981;
  const q=make(id,type,index,skill);
  if(mode==='verify'&&q.kind==='choice')return {...q,kind:'text',choices:undefined};
  return q;
 });
}
