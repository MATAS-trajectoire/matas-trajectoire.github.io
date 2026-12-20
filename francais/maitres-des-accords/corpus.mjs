import {nouns,adjectives,fixedNouns,forms} from './lexique.mjs';
import {people,objects,traps as trapRows} from './phrases.mjs';
export const tokenize=text=>text.normalize('NFC').replace(/\b([lLdD])[’']/g,'$1’ ').match(/[lLdD]’(?=\s)|[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*|[^\s]/gu)??[];
export const normalize=text=>String(text??'').normalize('NFC').toLocaleLowerCase('fr').replace(/[’‘]/g,"'").replace(/\s*'\s*/g,"'").replace(/\s+/g,' ').trim();
export const cap=s=>s.charAt(0).toLocaleUpperCase('fr')+s.slice(1);
export const sentence=words=>cap(words.join(' ').replace(/\s+([,.!?;:])/g,'$1').replace(/’ /g,'’'))+'.';
export const levels=['Les fondations','La chaîne nominale','Le sujet commande','Tout est lié','Attention aux pièges','Les accords experts'];
export const skills={
 det:'Accord du déterminant', nom:'Forme du nom', adj:'Accord de l’adjectif', verbe:'Accord sujet-verbe',
 attribut:'Accord de l’attribut', être:'Participe passé avec être', avoir:'Participe passé avec avoir',
 participe:'Participe passé employé comme adjectif', stable:'Éléments à conserver', donneur:'Donneur d’accord',
 repère:'Repérage des erreurs', changements:'Repérage des mots qui changent', transformation:'Réécriture complète', piège:'Pièges syntaxiques'
};
export const hints={
 det:'Quel est le genre et le nombre du nom accompagné par ce déterminant ?',nom:'Le nom demandé désigne-t-il une ou plusieurs personnes ou choses ? Vérifie aussi sa forme.',
 adj:'Quel nom cet adjectif précise-t-il ? Vérifie le genre et le nombre de ce nom.',
 verbe:'Repère le sujet entier. Par quel pronom peux-tu le remplacer ?',attribut:'Quel groupe l’attribut décrit-il ? Vérifie son genre et son nombre.',
 être:'Dans cette construction avec être, repère le sujet de l’auxiliaire.',avoir:'Cherche le CVD et sa position par rapport au participe.',
 participe:'Quel nom le participe complète-t-il ?',stable:'Quels mots appartiennent à la partie de la phrase qui doit rester identique ?',
 donneur:'Cherche le groupe ou le mot auquel le receveur est rattaché.',repère:'Vérifie les liens entre déterminant, nom, adjectif et verbe.',
 changements:'Compare le groupe de départ et le groupe demandé. Quels mots changent à l’écrit ?',
 transformation:'Relis chaque chaîne séparément, puis vérifie les groupes à conserver.',piège:'Cherche le sujet et son noyau, même si d’autres noms ou pronoms sont plus proches.'
};
const features=['masculin singulier','féminin singulier','masculin pluriel','féminin pluriel'];
const gender=i=>i%2===0?'masculin':'féminin';
const number=i=>i<2?'singulier':'pluriel';
const family=(key,table)=>key?forms(table,key)??(key.includes('/')?key.split('/'):null):null;
const plain=word=>({word,role:'stable',class:'hors cible'});
const cell=(word,role,category)=>({word,role,class:category});
const adjectiveCell=(f,i,role='adj')=>cell(f[i],role,role==='être'?'participe passé':'adjectif');
const indefinite=['un','une','des','des'];
const definite=['le','la','les','les'];
const articleForms=(article,name)=>article==='un'||article==='une'?indefinite:
 [ /^[aeiouéèêàâîïôùû]/i.test(name[0])?'l’':definite[0],/^[aeiouéèêàâîïôùû]/i.test(name[1])?'l’':definite[1],...definite.slice(2)];

function makeContext(row,id,fixed=false,object=false){
 const [det,pre,key,post,verb,tail='',
  ending='',endingRole='',lead='']=row;
 const names=fixed?(()=>{
  const [g,u,p]=fixedNouns[key];return g==='m'?[u,u,p,p]:[u,u,p,p];
 })():forms(nouns,key);
 const prefix=family(pre,adjectives),suffix=family(post,adjectives),predicate=family(ending,adjectives);
 const [singular,plural]=verb.split('/');
 const nounIndex=(fixed&&fixedNouns[key][0]==='f')?1:0;
 const base=articleForms(det,prefix??names);
 const render=i=>{
  const determiner=i>=2&&prefix&&base[i]==='des'?'de':base[i];
  const gn=[cell(determiner,'det','déterminant'),...(prefix?[adjectiveCell(prefix,i)]:[]),cell(names[i],'nom','nom'),...(suffix?[adjectiveCell(suffix,i)]:[])];
  const verbal=object?[]:[cell(i<2?singular:plural,'verbe','verbe')];
  const pp=predicate?(endingRole||(/^(est|sont)$/.test(singular)&&ending.includes('/')?'être':'attribut')):null;
  const rest=tokenize(tail).map(plain);
  return [...tokenize(lead).map(plain),...gn,...verbal,...rest,...(pp?[adjectiveCell(predicate,i,pp)]:[])];
 };
 // Les séries créées à partir du corpus contrôlé n'élident que devant un nom
 // en première position dans le GN. L'apostrophe reste une cellule d'accord.
 const indices=fixed?[nounIndex,nounIndex+2]:[0,1,2,3];
 const transforms=[];
 for(const from of indices)for(const to of indices){
  if(from===to)continue;
  const a=render(from),b=render(to),changed=a.flatMap((x,i)=>normalize(x.word)===normalize(b[i].word)?[]:[i]);
  if(!changed.length)continue;
  const roleList=[...new Set(changed.map(i=>b[i].role))];
  const direction=from%2===to%2?'nombre':number(from)===number(to)?'genre':'double';
  const level=predicate?(b.at(-1).role==='être'?6:4):direction==='double'?4:
   roleList.includes('verbe')?3:prefix||suffix||['cheval','bijou','vitrail','tableau','journal'].includes(key)?2:1;
  const nom=b.findIndex(x=>x.role==='nom');
  const target=b.flatMap((x,i)=>['det','nom','adj'].includes(x.role)?[i]:[]);
  const gn=target.map(i=>a[i].word).join(' ').replace(/’ /g,'’');
  const groupText=gs=>gs.map(i=>b[i].word).join(' ').replace(/’ /g,'’');
  const receivers=b.flatMap((x,i)=>['det','adj'].includes(x.role)?[i]:[]);
  const vg=b.flatMap((x,i)=>['verbe','attribut','être'].includes(x.role)?[i]:[]);
  const graph=[
   {from:b[nom].word,words:[nom],to:receivers,meaning:'genre et nombre · '+features[to],role:'nom'},
   ...(vg.length?[{from:groupText(target),words:target,to:vg,meaning:'sujet · 3e personne · '+number(to),role:'verbe'}]:[])
  ];
  const source=sentence(a.map(x=>x.word)),answer=sentence(b.map(x=>x.word));
  if(transforms.some(t=>t.source===source&&t.answer===answer))continue;
  const tokens=b.map((x,i)=>({...x,id:i,group:target.includes(i)?'gn':null,gender:gender(to),number:number(to),person:3}));
  transforms.push({id:id+'-'+from+'-'+to,base:id,source,answer,a:a.map(x=>x.word),b:b.map(x=>x.word),tokens,changed,target,graph,level,direction,gender:gender(to),number:number(to),features:features[to],gn,object,skills:roleList});
 }
 return {id,defaultSource:sentence(render(nounIndex).map(x=>x.word)),transforms};
}

// GN objets employés dans des contextes explicitement rédigés.
const simple = `un|ballon|Sam cherche
un|vélo|Maya photographie
un|ticket|Le gardien vérifie
une|lampe|Mila allume
une|clé|Nora retrouve
une|boîte|Lina ouvre
une|carte|Alex dessine
une|lettre|Tom relit
une|gourde|Zoé remplit
une|valise|La guide soulève
un|dessin|Leo accroche
un|message|Noah efface
un|manteau|Eli emprunte
une|photo|Maya agrandit
une|porte|La concierge ferme
une|table|La technicienne nettoie
une|étagère|Le menuisier pose
un|panneau|L’équipe installe
une|assiette|Le serveur apporte
une|trousse|Mila range`;
export const contexts=[
 ...people.split('\n').map((line,i)=>makeContext(line.split('|'),'p'+(i+1))),
 ...objects.split('\n').map((line,i)=>makeContext(line.split('|'),'o'+(i+1),true)),
 ...simple.split('\n').map((line,i)=>{
  const [det,noun,lead]=line.split('|');
  return makeContext([det,'',noun,'','/','','','',lead],'g'+(i+1),true,true);
 })
];
export const transformations=contexts.flatMap(c=>c.transforms);
// Des leçons spécialisées sur donneurs non adjacents, sujets composés et CVD.
export const traps=trapRows.split('\n').map((line,i)=>{
 const [type,marked,from,wrong,other,explanation]=line.split('|');
 const [,before,correct,after]=marked.match(/^(.*?)\{(.*?)\}(.*)$/);
 const source=before+correct+after;
 const skill={être:'être',avoir:'avoir',participe:'participe',attribut:'attribut',irrégulier:'nom',invariable:'stable'}[type]??'verbe';
 const level=['être','avoir','participe'].includes(type)?6:type==='attribut'?4:5;
 return {id:'t'+(i+1),type,source,blank:before+'…'+after,wrongPhrase:before+wrong+after,position:tokenize(before).length,correct,from,wrong,other,explanation,skill,level};
});
export function reason(t,i){
 const x=t.tokens[i],role=x.role, f=t.features;
 const word=t.b[i], relation=t.graph.find(g=>g.to.includes(i));
 if(role==='det'||role==='adj')return '« '+word+' » s’accorde avec « '+relation?.from+' » au '+f+'.';
 if(role==='nom')return 'Le nom prend la forme « '+word+' » au '+f+'.';
 if(role==='verbe')return 'Le groupe sujet « '+relation?.from+' » commande la 3e personne du '+t.number+'.';
 if(role==='attribut')return 'L’attribut « '+word+' » décrit le sujet « '+relation?.from+' » et s’accorde avec lui.';
 if(role==='avoir')return 'Le CVD « '+relation?.from+' » est placé avant le participe « '+word+' », qui s’accorde avec lui.';
 if(role==='être')return 'Dans cette construction avec être, « '+word+' » s’accorde avec le sujet « '+relation?.from+' ».';
 return '« '+word+' » est en dehors de la chaîne transformée et reste identique.';
}

const complex = [
 ['x1','La lettre que Léa a écrite est longue.','Les lettres que Léa a écrites sont longues.',[0,1],[0,1,5,6,7],['det','nom','avoir','verbe','attribut'],1],
 ['x2','La photo que Nora a prise est nette.','Les photos que Nora a prises sont nettes.',[0,1],[0,1,5,6,7],['det','nom','avoir','verbe','attribut'],1],
 ['x3','Le dessin que Sam a préparé semble original.','Les dessins que Sam a préparés semblent originaux.',[0,1],[0,1,5,6,7],['det','nom','avoir','verbe','attribut'],0],
 ['x4','La fenêtre de la vieille maison reste ouverte.','Les fenêtres de la vieille maison restent ouvertes.',[0,1,2,3,4,5],[0,1,6,7],['det','nom','verbe','attribut'],1],
 ['x5','Le chien des voisins aboie doucement.','Les chiens des voisins aboient doucement.',[0,1,2,3],[0,1,4],['det','nom','verbe'],0],
 ['x6','La feuille de cet arbre tombe sur le sol.','Les feuilles de cet arbre tombent sur le sol.',[0,1,2,3,4],[0,1,5],['det','nom','verbe'],1],
];
for(const [id,first,second,target,indices,roles,genre] of complex){
 const level=roles.includes('avoir')?6:5;
 const runs=[];
 for(const plural of [true,false]){
  const source=plural?first:second,answer=plural?second:first;
  const a=tokenize(source).slice(0,-1),b=tokenize(answer).slice(0,-1),to=genre+(plural?2:0);
  const gn=words=>target.map(i=>words[i]).join(' ');
  const skills=[...new Set(roles)];
  const roleAt=i=>roles[indices.indexOf(i)]??'stable';
  const graph=[
   {from:b[1],words:[1],to:[0],meaning:'genre et nombre · '+features[to],role:'nom'},
   ...(id==='x4'?[{from:'maison',words:[5],to:[3,4],meaning:'nom à l’intérieur du groupe sujet · féminin singulier',role:'nom'}]:[]),
   ...(roles.includes('avoir')?[{from:b[1]+' (repris par « que »)',words:[1],to:[5],meaning:'CVD placé avant le participe',role:'avoir'}]:[]),
   {from:roles.includes('avoir')?b.slice(0,6).join(' '):gn(b),words:roles.includes('avoir')?[0,1,2,3,4,5]:target,to:indices.filter(i=>['verbe','attribut'].includes(roleAt(i))),meaning:'sujet · 3e personne · '+number(to),role:'verbe'},
  ];
  runs.push({id:id+(plural?'-0-2':'-2-0'),base:id,source,answer,a,b,changed:indices,target,graph,level,direction:'nombre',gender:gender(to),number:number(to),features:features[to],gn:gn(a),object:false,skills,tokens:b.map((word,i)=>({id:i,word,role:roleAt(i),group:target.includes(i)?'gn':null}))});
 }
 contexts.push({id,defaultSource:first,transforms:runs});
 transformations.push(...runs);
}
