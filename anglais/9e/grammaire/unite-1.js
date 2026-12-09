const clubs = [
  {name:'Film Club', english:'film', icon:'🎬', action:'making videos', french:'faire des vidéos', verb:'make', third:'makes', object:'videos'},
  {name:'Drama Club', english:'drama', icon:'🎭', action:'acting', french:'jouer la comédie', verb:'act', third:'acts', object:'on stage'},
  {name:'Photography Club', english:'photography', icon:'📷', action:'taking photos', synonyms:['taking pictures'], french:'prendre des photos', verb:'take', third:'takes', object:'photos'},
  {name:'Music Club', english:'music', icon:'🎸', action:'playing music', french:'jouer de la musique', verb:'play', third:'plays', object:'music'},
  {name:'Art Club', english:'art', icon:'🎨', action:'drawing comics', french:'dessiner des bandes dessinées', verb:'draw', third:'draws', object:'comics'},
  {name:'Chess Club', english:'chess', icon:'♟️', action:'playing chess', french:'jouer aux échecs', verb:'play', third:'plays', object:'chess'}
];
const mission = {
  key:'scool-grammar-en-9e-u1',
  success:'Club trouvé !',
  rules:{
    present:'Au présent simple, ajoute -s à la troisième personne : Maya draws.',
    question:'Après does, utilise la base verbale like. Avec they, utilise do : Do they like drawing?',
    likes:'Avec he ou she, écris likes. Pour parler d’une activité, fais suivre like ou likes d’un verbe en -ing.'
  },
  variants:['Maya','Noah','Lina','Sam','Ava','Eli','Zoé','Tom','Nora','Leo','Mila','Alex'].map((name,i)=>({
    name, icon:['👩🏽','🧑🏻','👩🏻','🧑🏾'][i%4], stands:[clubs[i%6],clubs[(i+1+i%2)%6],clubs[(i+3)%6]], plural:i>=6
  })),
  build(v){
    const {name,stands:[target,other],plural}=v;
    const subject=plural?'they':name;
    const aux=plural?'Do':'Does';
    const question=club=>aux+' '+subject+' like '+club.action;
    const formulations=(club,pattern)=>(plural?['they']:[name,'she','he','the student']).flatMap(person=>
      [club.action,...(club.synonyms??[])].map(activity=>pattern(person,activity)));
    const pronoun=plural?'they':['Maya','Lina','Ava'].includes(name)?'she':'he';
    const negative=plural?"don't":"doesn't";
    const membership=plural?"aren't":"isn't";
    const probe=club=>({
      skill:'question',stage:club===target?'Vérifie le loisir':'Pose une question',
      prompt:(club===target?'Écris la question en anglais. ':'Touche les mots dans le bon ordre. ')+'Demande si '+(plural?'le duo aime ':'le personnage aime ')+club.french+'.',
      ultimate:'Demande en anglais si '+(plural?'le duo aime ':'le personnage aime ')+club.french+'.',
      answer:question(club), alternatives:formulations(club,(person,activity)=>aux+' '+person+' like '+activity), grammar:{prefix:[aux,subject,'like'],activity:club.action},
      clue:club===target?'Oui, '+(plural?'ils aiment ':'le personnage aime ')+club.french+'.':'No, '+pronoun+' '+negative+'. '+pronoun[0].toUpperCase()+pronoun.slice(1)+' '+membership+' in the '+club.english+' club.'
    });
    const reject=probe(other), confirm=probe(target);
    reject.tokens=reject.answer.split(' ');
    confirm.clue+=' Cette activité est proposée au club '+target.name+'.';
    return [
      {skill:'present',stage:'Découvre le loisir',
       prompt:'Choisis la phrase correcte en anglais. '+name+' aime '+target.french+'.',
       review:'Complète au présent simple : '+name+' ___ '+target.object+'. ('+target.verb+')',
       ultimate:'Complète au présent simple : '+name+' ___ '+target.object+'. ('+target.verb+')',
       answer:name+' '+target.third+' '+target.object,
       reviewAnswer:target.third, ultimateAnswer:target.third,
       options:[name+' '+target.verb+' '+target.object,name+' '+target.third+' '+target.object,name+' does '+target.third+' '+target.object],
       clue:'Le carnet de '+name+' contient un indice : '+target.icon+' '+target.french+'.'},
      reject, confirm,
      {skill:'stand', stage:'Choisis le club',prompt:'Touche le club qui propose cette activité : '+target.french+'.',answer:target.name,options:v.stands.map(c=>c.name),clue:'Le responsable du club '+target.name+' attend ta recommandation.'},
      {skill:'likes', stage:'Explique ton choix',prompt:'Écris en anglais que '+(plural?'le duo aime ':name+' aime ')+target.french+'.',ultimate:'Justifie le choix du club en anglais.',
       answer:subject+' '+(plural?'like':'likes')+' '+target.action,
       alternatives:formulations(target,(person,activity)=>person+' '+(plural?'like':'likes')+' '+activity),
       grammar:{prefix:[subject,plural?'like':'likes'],activity:target.action,pronouns:plural?[]:['she','he','the student']},
       clue:'Le club inscrit '+name+' pour une séance d’essai.'}
    ];
  },
  scene(v,position,mode){
    if(mode!=='story'||position<3) return [];
    const [target,other,last]=v.stands;
    const visible=mode==='story';
    return [
      {icon:v.icon,label:v.name+(v.plural?' et son ami':''),state:'À la fête de l’école'},
      ...[last,target,other].map(club=>({
        icon:club.icon,label:club.name,
        state:visible&&position>=4?(club===target?'Club retenu':'Écarté'):
          visible&&position>=2&&club===other?'Écarté':visible&&position>=3&&club===target?'Confirmé':'Autre club',
        choice:visible&&position===3?club.name:null
      }))
    ];
  }
};
