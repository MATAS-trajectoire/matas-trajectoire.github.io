export const motto='Parce que progresser, c’est cool !';
export const places={
 lab:{label:'The science lab',feature:'a microscope and glass test tubes'},
 workshop:{label:'The workshop',feature:'a cupboard under the tools'},
 computers:{label:'The computer room',feature:'computers and keyboards'},
 reception:{label:'The reception',feature:'a bell on the desk'},
 storage:{label:'The storage room',feature:'shelves full of boxes'},
 exhibition:{label:'The exhibition room',feature:'a model aeroplane above a table'}
};
const names=['Maya','Noah','Lina','Sam','Ava','Eli','Zoé','Tom','Nora','Leo','Mila','Alex'];
const casts=[
 ['Leo','Maya','Sam'],['Nora','Tom','Lina'],['Eli','Ava','Alex'],['Zoé','Noah','Mila']
];
const profiles=Object.fromEntries(names.map(name=>[name,{
 name,id:name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(),
 pronoun:['Maya','Lina','Ava','Zoé','Nora','Mila'].includes(name)?'she':'he'
}]));

export const scenarios=[
 {
 id:'blue',title:'La lampe sans pile',invention:'une lampe sans pile',object:'the blue folder',short:'the folder',fr:'la chemise bleue',
 article:'a blue folder',base:'find',past:'found',wrong:'finded',start:'in the science lab',startFr:'dans le laboratoire',
 transfer:'gave',transferBase:'give',noVerb:'take',noPast:'took',noWrong:'taked',excluded:'computers',wrongVerbFr:'apporté',
 questionWord:'Where',questionVerb:'put',questionPast:'putted',questionEnd:'',questionFr:'où le témoin a posé la chemise bleue',
 feature:'I put it in a cupboard under the tools.',ultimateFeature:'A cupboard under the tools. That’s where the folder is.',
 target:'workshop',decoy:'lab',reason:'Sam moved the plans away from a glass of water to keep them dry.'
 },
 {
 id:'yellow',title:'L’horloge solaire',invention:'une horloge solaire',object:'the yellow envelope',short:'the envelope',fr:'l’enveloppe jaune',
 article:'a yellow envelope',base:'see',past:'saw',wrong:'seed',start:'in the computer room',startFr:'dans la salle informatique',
 transfer:'gave',transferBase:'give',noVerb:'take',noPast:'took',noWrong:'taked',excluded:'storage',wrongVerbFr:'apporté',
 questionWord:'What',questionVerb:'see',questionPast:'saw',questionEnd:' next to it',questionFr:'quel objet le témoin a vu à côté de l’enveloppe',
 feature:'I saw a small bell on the desk. I put the envelope next to it.',ultimateFeature:'The envelope is on a desk next to a small bell.',
 target:'reception',decoy:'computers',reason:'Lina thought someone had forgotten the envelope. She left it by the bell so people could find it.'
 },
 {
 id:'red',title:'Le planeur miniature',invention:'un planeur miniature',object:'the red envelope',short:'the envelope',fr:'l’enveloppe rouge',
 article:'a red envelope',base:'get',past:'got',wrong:'getted',start:'in the workshop',startFr:'dans l’atelier',
 transfer:'gave',transferBase:'give',noVerb:'take',noPast:'took',noWrong:'taked',excluded:'lab',wrongVerbFr:'apporté',
 questionWord:'When',questionVerb:'move',questionPast:'moved',questionEnd:'',questionFr:'quand le témoin a déplacé l’enveloppe rouge',
 feature:'I moved it at four. The model aeroplane was already above the table, so I put it on that table.',ultimateFeature:'Four o’clock. The envelope is on a table under the model aeroplane.',
 target:'exhibition',decoy:'workshop',reason:'Alex put the envelope with the model aeroplane. He thought it belonged with the display.'
 },
 {
 id:'green',title:'Le chauffage de poche',invention:'un chauffage de poche',object:'the green box',short:'the box',fr:'la boîte verte',
 article:'a green box',base:'have',past:'had',wrong:'haved',start:'at reception',startFr:'à l’accueil',
 transfer:'gave',transferBase:'give',noVerb:'take',noPast:'took',noWrong:'taked',excluded:'exhibition',wrongVerbFr:'apporté',
 questionWord:'Where',questionVerb:'leave',questionPast:'left',questionEnd:'',questionFr:'où le témoin a laissé la boîte verte',
 feature:'I left it on a shelf with the spare boxes.',ultimateFeature:'Look for a shelf full of spare boxes.',
 target:'storage',decoy:'reception',reason:'Mila moved the box off a busy desk so it would not fall. She put it with the spare boxes.'
 }
].map((s,index)=>{
 const [first,second,third]=casts[index].map(n=>profiles[n]);
 const options=[s.target,s.excluded,s.decoy];
 return {...s,first,second,third,options};
});
const frVerbs={find:'a trouvé',see:'a vu',get:'a reçu',have:'avait'};
const titles=['Examine le carnet de bord','Interroge le premier témoin','Vérifie un témoignage','Reconstitue les événements','Retrouve les documents','Rédige ton rapport'];
const upper=s=>s[0].toUpperCase()+s.slice(1);
const lowerPlace=s=>places[s].label.toLowerCase();
export function steps(s,chosen=s.target){
 const {first:a,second:b,third:c,object:o,short,base,past}=s;
 const reported=a.name+' '+past+' '+s.article+' '+s.start;
 const negative=b.name+" didn't "+s.noVerb+' '+o+' to '+lowerPlace(s.excluded);
 const q4=s.questionWord==='What'?'What did you see next to '+o+'?':s.questionWord+' did you '+s.questionVerb+' '+o+'?';
 const report1=a.name+' '+past+' '+o;
 const report2=c.name+' put '+o+' in '+lowerPlace(chosen);
 const give=a.name+' gave '+o+' to '+b.name+'.';
 const q2='What did you do with '+o+'?';
 const fields=[
  {kind:'past',title:titles[0],prompt:'Relève ce qui s’est passé hier. '+a.name+' '+frVerbs[base]+' '+s.fr+' '+s.startFr+'.',
   document:'Yesterday, '+a.name+' ___ '+s.article+' '+s.start+'.',base,past,
   model:reported,options:[base,past,s.wrong],who:a,
   clue:reported+'.',neutral:'Log entry · '+a.name+' · '+upper(s.article)+' · '+s.start+'.',help:'Hier → past simple · '+base+' → '+past},
  {kind:'question',title:titles[1],prompt:'Demande à '+a.name+' ce qui a été fait de '+s.fr+'.',
   model:q2,word:'What',base:'do',past:'did',who:a,dialogue:'I gave it to '+b.name+'.',
   clue:give,neutral:'Next witness: '+b.name+'. Ask about '+o+'.',help:'What + did + you + do + … ?'},
  {kind:'negative',title:titles[2],prompt:'Écris en anglais où '+b.name+' n’a pas apporté '+s.fr+'.',
   model:negative,base:s.noVerb,past:s.noPast,who:b,
   dialogue:"I didn't take "+short+' to '+lowerPlace(s.excluded)+'. I gave it to '+c.name+'.',
   clue:negative+'. '+b.name+' gave it to '+c.name+'.',
   neutral:'Location ruled out: '+places[s.excluded].label+'. Next witness: '+c.name+'.',
   help:'Sujet + didn’t + base verbale + destination'},
  {kind:'question',title:titles[3],prompt:'Demande-lui '+s.questionFr+'.',model:q4,word:s.questionWord,base:s.questionVerb,past:s.questionPast,
   who:c,dialogue:s.feature,clue:s.feature,neutral:s.ultimateFeature,help:s.questionWord+' + did + you + base verbale + … ?'},
  {kind:'place',title:titles[4],prompt:'Compare les lieux avec les témoignages. Où vas-tu chercher '+s.fr+' ?',
   model:places[s.target].label,options:s.options,clue:upper(o)+' is in '+lowerPlace(s.target)+'.',neutral:'Search location recorded.'},
  {kind:'report',title:titles[5],prompt:'Écris deux phrases. Dis que '+a.name+' '+frVerbs[base]+' '+s.fr+'. Puis indique où '+c.name+' a placé l’objet, avec le lieu que tu as choisi.',
   model:report1+'. '+report2+'.',parts:[report1,report2],base,past,
   who:c,help:'Sujet + verbe au passé + complément. Au passé, put reste put.'}
 ];
 return fields.map((t,i)=>({...t,s,i}));
}
