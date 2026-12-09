const mission = {
  key: 'scool-grammar-en-9e-u7',
  rules: {
    past: 'Au passé affirmatif, un verbe irrégulier change de forme. Exemple : We found the key.',
    negative: 'Après didn’t, le verbe reprend sa forme de base. Exemple : She didn’t find the key.',
    question: 'Pour demander où, quand ou ce que quelqu’un a fait : mot interrogatif + did + sujet + verbe de base. Exemple : Where did he find it?'
  },
  variants: [
    {person:'Nina', item:'blue folder', itemFr:'une chemise bleue', place:'la salle des maquettes', final:'la grande armoire', verb:'find', past:'found', wrong:'finded', action:'leave', french:'laissé'},
    {person:'Sam', item:'silver case', itemFr:'une mallette argentée', place:'la salle d’impression', final:'le tiroir du bas', verb:'take', past:'took', wrong:'taked', action:'open', french:'ouvert'},
    {person:'Ava', item:'green notebook', itemFr:'un carnet vert', place:'la salle des essais', final:'la station de recharge', verb:'see', past:'saw', wrong:'seed', action:'hide', french:'caché'},
    {person:'Noah', item:'black box', itemFr:'une boîte noire', place:'l’atelier', final:'le placard à outils', verb:'get', past:'got', wrong:'getted', action:'drop', french:'déposé'}
  ],
  build(v) {
    return [
      {
        skill:'past', stage:'Le carnet de bord',
        prompt:'Choisis le verbe au passé. Yesterday, '+v.person+' ___ the '+v.item+' near the prototype.',
        ultimate:'Complète au passé. Yesterday, '+v.person+' ___ the '+v.item+' near the prototype. ('+v.verb+')',
        review:'Complète au passé ('+v.verb+'). Yesterday, '+v.person+' ___ the '+v.item+'.',
        answer:v.past, options:[v.verb,v.past,v.wrong],
        clue:'Le carnet identifie '+v.person+' et le contenant du brevet : '+v.itemFr+'. Le badge a ensuite été scanné à l’accueil.'
      },
      {
        skill:'negative', stage:'Le registre de l’accueil',
        prompt:'Écris en anglais que '+v.person+' n’a pas '+v.french+' le contenant à l’accueil. Mots utiles : « '+v.action+' », « it » et « at reception »',
        ultimate:'Traduis : '+v.person+' n’a pas '+v.french+' le contenant à l’accueil.',
        answer:v.person+' didn’t '+v.action+' it at reception',
        alternatives:[v.person+' did not '+v.action+' it at reception'],
        tokens:[v.person,'didn’t',v.action,'it','at reception'],
        clue:'Le brevet n’est plus à l’accueil. Le registre désigne un témoin : le gardien de '+v.place+'.'
      },
      {
        skill:'question', stage:'Le témoin',
        prompt:'Demande en anglais où '+v.person+' a mis le contenant. Mots utiles : « put » et « it ».',
        ultimate:'Traduis : Où est-ce que '+v.person+' l’a mis ?',
        answer:'Where did '+v.person+' put it',
        clue:'Le gardien te conseille de fouiller ici : '+v.final+'.'
      },
      {
        skill:'location', stage:'La fouille',
        prompt:'Le témoin a indiqué la cachette. Où cherches-tu ?',
        answer:v.final,
        options:[v.final,'le bureau de l’accueil','le casier rouge'],
        clue:'Tu ouvres la cachette et retrouves l’enveloppe du brevet.'
      }
    ];
  }
};
