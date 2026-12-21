import {verbs,byId,labels,persons,orthography,displayForm} from './verbs.mjs';
import {contexts,meaning,modalExamples,repairs,storyTexts,interviews} from './contexts.mjs';
export const activities=[
 ['sammler','Der Verbsammler','Associe chaque verbe à son sens.'],
 ['formen','Die fehlenden Formen','Complète les trois formes principales.'],
 ['praesens','Der Präsens-Meister','Conjugue le verbe au présent.'],
 ['partizip','Die Partizip-Fabrik','Construis le participe passé.'],
 ['aux','Haben oder sein?','Choisis l’auxiliaire qui convient dans la phrase.'],
 ['perfekt','Der Perfekt-Baumeister','Assemble l’auxiliaire et le participe passé.'],
 ['klammer','Die Satzklammer','Reconstruis la phrase et place les deux parties du verbe.'],
 ['richtig','Das richtige Verb','Trouve le verbe qui donne du sens à la phrase.'],
 ['modal','Die Modalverb-Mission','Exprime obligation, possibilité ou volonté.'],
 ['reparatur','Die Reparaturwerkstatt','Corrige une phrase ou reconnais qu’elle est correcte.'],
 ['memory','Das Verb-Memory','Associe un infinitif et un participe.'],
 ['familien','Die Verbfamilien','Reconnais les familles de conjugaison.'],
 ['maschine','Die Zeitmaschine','Transforme une phrase à un temps indiqué.'],
 ['detektiv','Der Zeitdetektiv','Identifie le temps employé en contexte.'],
 ['geschichte','Die Geschichte','Complète un récit suivi.'],
 ['interview','Das Interview','Réponds après avoir lu un témoignage.'],
 ['paare','Die Verbpaare','Distingue deux verbes faciles à confondre.'],
 ['challenge','Die grosse Herausforderung','Mélange les compétences.'],
 ['partikel','Der Partikel-Meister','Place la particule ou retrouve le bon préfixe.']
];
export const tenses={present:'Präsens',perfect:'Perfekt',past:'Präteritum',future:'Futur I'};
export function shuffle(list){
 const out=[...list];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
const normal=s=>String(s??'').normalize('NFC').toLocaleLowerCase('de').trim().replace(/[.!?]$/,'').replace(/\s+/g,' ');
const germany=s=>s.split(' ').map(orthography).join(' ');
export const match=(given,expected)=>normal(given)===normal(expected)||normal(given)===germany(normal(expected));
const f=(label,valid,options)=>({label,valid:Array.isArray(valid)?valid:[valid],...(options?{options}:{})});
const choice=(label,valid,wrong)=>{
 const answers=Array.isArray(valid)?valid:[valid];
 const distinct=[];
 for(const x of wrong){
  if(x&&!answers.some(a=>match(x,a)||match(a,x))&&!distinct.some(a=>match(x,a)||match(a,x)))distinct.push(x);
 }
 const options=shuffle([answers[0],...distinct]);
 return f(label,answers,options);
};
function translationDistractors(v){
 const parts=s=>String(s).split(/\s*[,;/]\s*/).map(normal);
 const used=parts(v.fr), out=[];
 for(const o of shuffle(verbs.filter(o=>o.id!==v.id))){
  const p=parts(o.fr);
  if(p.some(x=>used.includes(x))||out.some(x=>match(x,o.fr)||match(o.fr,x)))continue;
  out.push(o.fr);used.push(...p);
  if(out.length===4)break;
 }
 return out;
}
const q=(activity,verb,source,prompt,fields,explain,extra={})=>({id:activity+':'+verb+':'+source+':'+prompt,activity,verb,source,prompt,fields,explain,...extra});
const variant=c=>c.variant?{...byId[c.id],...byId[c.id].variants[0]}:byId[c.id];
const sentence=(c,time,aux=c.aux[0])=>{
 const v=variant(c),i=c.person;
 const parts=time==='perfect'?[byId[aux].present[i],v.part]:time==='future'?[byId.werden.present[i],v.id]:[v[time][i],v.particle];
 return [c.subject,parts[0],c.rest,parts[1]].filter(Boolean).join(' ')+'.';
};
const traces=v=>[v.id,displayForm(v,'past',2),v.aux.join(' / ')+' '+v.part].join(' · ');
const pairs=[
 ['Das Buch ___ auf dem Tisch.','liegt','liegt','liegen','legt','Liegen décrit la position. Legen indique qu’on pose quelque chose.'],
 ['Ich ___ das Buch auf den Tisch.','lege','lege','legen','liege','Legen indique le changement de position, ici vers la table.'],
 ['Mia ___ auf dem Stuhl.','sitzt','sitzt','sitzen','setzt','Sitzen décrit la position assise.'],
 ['Mia ___ sich auf den Stuhl.','setzt','setzt','setzen','sitzt','Sich setzen indique le mouvement.'],
 ['Ich ___ den Weg zum Bahnhof.','kenne','kenne','kennen','weiss','Kennen s’emploie avec le lieu ou la personne que l’on connaît.'],
 ['Ich ___, wann der Bus abfährt.','weiss','weiss','wissen','kenne','Wissen s’emploie ici avec une information.'],
 ['Wir ___ auf den Bus.','warten','warten','warten','erwarten','Warten auf décrit l’attente.'],
 ['Wir ___ morgen Besuch.','erwarten','erwarten','erwarten','warten','Erwarten prend ici le complément direct Besuch.']
];
function contextual(id,config){
 const pool=[...contexts,{id:'schaffen',person:2,subject:'Die Künstlerin',rest:'ein neues Werk',aux:['haben'],variant:true}]
  .filter(c=>(config.verbs===undefined||config.verbs.includes(c.id))&&(!config.persons||config.persons.includes(c.person)));
 return pool.flatMap(c=>{
  const v=variant(c),i=c.person;
  const source=c.subject+' ___ '+c.rest+(v.particle?' ___.':'.');
  if(id==='praesens')return q(id,v.id,source,'Complète au Präsens ('+v.id+').',
   [f('Verbe',v.present[i]),...(v.particle?[f('Particule',v.particle)]:[])],sentence(c,'present')+' · '+traces(v));
  if(id==='aux')return q(id,v.id,c.subject+' ___ '+c.rest+' '+v.part+'.','Choisis l’auxiliaire du Perfekt.',
   [choice('Auxiliaire',c.aux.map(a=>byId[a].present[i]),['haben','sein'].map(a=>byId[a].present[i]))],
   c.aux.map(a=>sentence(c,'perfect',a)).join(' / ')+' · Dans ce contexte : '+c.aux.join(' ou ')+'.');
  if(id==='perfekt')return q(id,v.id,c.subject+' ___ '+c.rest+' ___.','Complète au Perfekt ('+v.id+').',
   [f('Auxiliaire',c.aux.map(a=>byId[a].present[i])),f('Partizip II',v.part)],c.aux.map(a=>sentence(c,'perfect',a)).join(' / ')+' · '+traces(v));
  if(id==='partikel'&&!v.particle)return [];
  if(id==='partikel')return q(id,v.id,c.subject+' '+v.present[i]+' '+c.rest+' ___.','Ajoute la particule de '+v.id+'.',
   [choice('Particule',v.particle,shuffle(['ab','an','auf','aus','ein','mit','vor','zu','zurück'].filter(p=>p!==v.particle)).slice(0,3))],
   sentence(c,'present')+' Dans la principale, la particule '+v.particle+' se place à la fin.');
  if(id==='klammer'){
   const time=config.time==='present'&&v.particle?'present':config.time==='future'?'future':'perfect';
   if(config.time==='present'&&!v.particle)return [];
   const first=time==='perfect'?byId[c.aux[0]].present[i]:time==='future'?byId.werden.present[i]:v.present[i];
   const last=time==='perfect'?v.part:time==='future'?v.id:v.particle;
   const answer=sentence(c,time);
   return q(id,v.id,v.id,'Assemble la phrase au '+tenses[time]+' en commençant par « '+c.subject+' ».',[f('Phrase',answer)],
    answer+' · '+first+' et '+last+' encadrent le milieu de la phrase.',{tokens:shuffle([c.subject,first,c.rest,last])});
  }
  if(id==='maschine'||id==='detektiv'){
   const allowed=config.time?[config.time]:['present','perfect','past','future'];
   return allowed.map(time=>{
    if(id==='detektiv')return q(id,v.id,sentence(c,time),'Identifie le temps du verbe.',
     [choice('Temps',tenses[time],Object.values(tenses))],tenses[time]+' · '+traces(v));
    return q(id,v.id,sentence(c,time==='present'?'perfect':'present'),'Réécris au '+tenses[time]+'.',
     [f('Phrase',time==='perfect'?c.aux.map(a=>sentence(c,time,a)):sentence(c,time))],
      sentence(c,time)+' · '+(time==='future'?'Werden conjugué et infinitif final.':traces(v)));
   });
  }
  return [];
 });
}
export function questions(id,config={}){
 const type=config.type, picked=config.verbs;
 const selected=verbs.filter(v=>(picked===undefined||picked.includes(v.id))&&(!type||type==='particle'&&v.particle||v.type===type));
 const only={...config,verbs:selected.map(v=>v.id)};
 let list=[];
 if(['praesens','aux','perfekt','klammer','maschine','detektiv','partikel'].includes(id))list=contextual(id,only);
 if(['sammler','formen','partizip','familien','praesens','partikel'].includes(id)){
  list.push(...selected.flatMap(v=>{
   if(id==='sammler')return q(id,v.id,v.id,'Retrouve le sens français.',[choice('Traduction',v.fr,translationDistractors(v))],traces(v));
   if(id==='formen')return q(id,v.id,v.id,'Écris les formes avec er.',[f('Präteritum',displayForm(v,'past',2)),f('Partizip II',v.part)],traces(v));
   if(id==='partizip')return q(id,v.id,v.id,'Écris le Partizip II.',[f('Partizip II',v.part)],traces(v));
   if(id==='familien')return q(id,v.id,traces(v),'Choisis la famille de conjugaison.',[choice('Famille',labels[v.type],Object.values(labels))],v.id+' · '+labels[v.type]);
   if(id==='partikel')return v.particle&&(!config.persons||config.persons.includes(2))?[q(id,v.id,v.id,'Écris le verbe à la troisième personne du singulier au Präsens.',[f('Verbe et particule',displayForm(v,'present',2))],traces(v))]:[];
   return [...persons,'Sie (politesse)'].flatMap((person,i)=>{
    if(config.persons&&!config.persons.includes(i))return [];
    const form=displayForm(v,'present',i===6?5:i);
    return q(id,v.id,person+' · '+v.id,'Conjugue au Präsens.',[f('Forme conjuguée',form)],person+' '+form);
   });
  }));
 }
 if(id==='richtig')list=meaning.map(([source,v,...wrong],i)=>q(id,['anrufen','helfen','aussteigen','mitnehmen','aufschreiben','fernsehen','warten','suchen'][i],source,'Choisis la forme qui convient au contexte.',[choice('Réponse',v,wrong)],source.replace('___',v).replace(' ___','')));
 if(id==='modal')list=modalExamples.map(([source,answer,v])=>q(id,v,source,'Complète avec la forme du modal indiquée ('+v+').',[f('Modal',answer)],source.replace('___',answer)+(answer==='möchte'?' · Möchte est une forme de mögen, employée ici pour demander poliment.':'')));
 if(id==='reparatur')list=repairs.map(([source,answer,v,note])=>q(id,v,source,'Réécris toute la phrase. Si elle est correcte, recopie-la.',[f('Phrase',answer)],answer+' · '+note));
 if(id==='klammer'&&!config.time&&!config.persons)list.push(
  q(id,'anrufen','die Grossmutter · du · anrufen','Forme une question au Perfekt.',[f('Phrase','Hast du die Grossmutter angerufen?')],
   'Hast du die Grossmutter angerufen? Dans une question fermée, l’auxiliaire occupe la première place.',{tokens:shuffle(['Hast','du','die Grossmutter','angerufen'])}),
  q(id,'fernsehen','ich · heute · nicht · fernsehen','Assemble la phrase négative au Präsens. Commence par Ich.',
   [f('Phrase','Ich sehe heute nicht fern.')],'Ich sehe heute nicht fern. Nicht précède le second élément du verbe.',{tokens:shuffle(['Ich','sehe','heute','nicht','fern'])}),
  q(id,'müssen','ich · gestern · arbeiten · müssen','Assemble la phrase au Perfekt. Commence par Ich.',
   [f('Phrase','Ich habe gestern arbeiten müssen.')],'Ich habe gestern arbeiten müssen. Quand le modal accompagne un infinitif, il reste lui aussi à l’infinitif.',{tokens:shuffle(['Ich','habe','gestern','arbeiten','müssen'])})
 );
 if(id==='partikel'&&!config.persons)list.push(q(id,'verstehen','Ich habe den Text ___.','Choisis le participe de verstehen.',[choice('Partizip II','verstanden',['geverstanden','vergestanden','versteht'])],
  'Verstanden : le préfixe ver- est inséparable et le participe ne reçoit pas ge-.'));
 if(id==='paare')list=pairs.map(([source,answer,,v,wrong,note])=>q(id,v,source,'Choisis le verbe qui convient.',[choice('Réponse',answer,[wrong])],note));
 if(id==='geschichte')list=(storyTexts.find(([name])=>name===config.story)??storyTexts[0])[2].map(([v,source,answer],i)=>{
  const [title,context]=storyTexts.find(([name])=>name===config.story)??storyTexts[0];
  const [first,last]=answer.split('|');
  const slots=[f('Verbe',first),...(last?[f('Particule',last)]:[])];
  const completed=source.replace('___',first).replace('___',last??'');
  return q(id,v,source,'Complète au présent ('+v+').',slots,completed,{title,context,order:i});
 });
 if(id==='interview')list=(interviews.find(([name])=>name===config.story)??interviews[0])[2].map(([source,answer,...wrong])=>{
  const [title,context]=interviews.find(([name])=>name===config.story)??interviews[0];
  return q(id,null,source,'Réponds à partir du témoignage.',[choice('Réponse',answer,wrong)],answer,{title,context});
 });
 return list.filter(item=>(!item.verb||only.verbs.includes(item.verb))&&(!config.format||
  (config.format==='choice')===item.fields.every(field=>field.options!==undefined)));
}
export function series(ids,size,config={}){
 if(ids.length===1&&['geschichte','interview'].includes(ids[0]))return questions(ids[0],config);
 const tasks=[],seen=new Set();
 const pools=ids.map(id=>shuffle(questions(id,config)));
 while(tasks.length<size&&pools.some(p=>p.length)){
  for(const pool of pools){
   while(pool.length&&tasks.length<size){
    const item=pool.pop();
    if(seen.has(item.id))continue;
    seen.add(item.id);tasks.push(item);break;
   }
  }
 }
 return tasks;
}
export const grade=(task,answers)=>task.fields.map((field,i)=>field.valid.some(answer=>match(answers[i],answer)));
export const expected=task=>task.fields.map(field=>field.valid.join(' / ')).join(' · ');
export function memoryDeck(selected){
 const observed=new Set(),pairs=[];
 for(const v of shuffle(verbs.filter(v=>!selected||selected.includes(v.id)))){
  if(observed.has(v.part))continue;
  observed.add(v.part);pairs.push({id:v.id+':0',pair:v.id,text:v.id},{id:v.id+':1',pair:v.id,text:v.part});
  if(pairs.length===12)break;
 }
 return shuffle(pairs);
}
