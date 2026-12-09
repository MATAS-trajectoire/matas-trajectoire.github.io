const mission = {
  key: 'scool-grammar-en-9e-u7',
  rules: {
    past: 'Au passé affirmatif, un verbe irrégulier change de forme. Exemple : We found the key.',
    negative: 'Après didn’t, le verbe reprend sa forme de base. Exemple : She didn’t find the key.',
    question: 'Pour demander où, quand ou ce que quelqu’un a fait : mot interrogatif + did + sujet + verbe de base. Exemple : Where did he find it?'
  },
  variants: [
    {person:'Nina', item:'blue folder', place:'la salle des maquettes', final:'the tall cabinet', verb:'find', past:'found', wrong:'finded', action:'leave', french:'laissé'},
    {person:'Sam', item:'silver case', place:'la salle d’impression', final:'the bottom drawer', verb:'take', past:'took', wrong:'taked', action:'open', french:'ouvert'},
    {person:'Ava', item:'green notebook', place:'la salle des essais', final:'the charging station', verb:'see', past:'saw', wrong:'seed', action:'hide', french:'caché'},
    {person:'Noah', item:'black box', place:'l’atelier', final:'the tool cupboard', verb:'get', past:'got', wrong:'getted', action:'drop', french:'déposé'}
  ],
  build(v) {
    return [
      {
        skill:'past', stage:'Le carnet de bord',
        prompt:'Choisis le verbe au passé. Yesterday, '+v.person+' ___ the '+v.item+' near the prototype.',
        ultimate:'Complète au passé. Yesterday, '+v.person+' ___ the '+v.item+' near the prototype. ('+v.verb+')',
        review:'Complète au passé ('+v.verb+'). Yesterday, '+v.person+' ___ the '+v.item+'.',
        answer:v.past, options:[v.verb,v.past,v.wrong],
        clue:'Le carnet identifie '+v.person+' et le contenant du brevet : '+v.item+'. Le badge a ensuite été scanné à l’accueil.'
      },
      {
        skill:'negative', stage:'Le registre de l’accueil',
        prompt:'Écris en anglais que '+v.person+' n’a pas '+v.french+' le contenant à l’accueil. Utilise '+v.action+', it et at reception.',
        ultimate:'Traduis : '+v.person+' n’a pas '+v.french+' le contenant à l’accueil.',
        answer:v.person+' didn’t '+v.action+' it at reception',
        alternatives:[v.person+' did not '+v.action+' it at reception'],
        tokens:[v.person,'didn’t',v.action,'it','at reception'],
        clue:'Le brevet n’est plus à l’accueil. Le registre désigne un témoin : le gardien de '+v.place+'.'
      },
      {
        skill:'question', stage:'Le témoin',
        prompt:'Demande en anglais où '+v.person+' a mis le contenant. Utilise put et it.',
        ultimate:'Traduis : Où est-ce que '+v.person+' l’a mis ?',
        answer:'Where did '+v.person+' put it',
        clue:'Le gardien répond : « Look in '+v.final+'. »'
      },
      {
        skill:'location', stage:'La fouille',
        prompt:'Le témoin a indiqué la cachette. Où cherches-tu ?',
        answer:v.final,
        options:[v.final,'the reception desk','the red locker'],
        clue:'Tu ouvres la cachette et retrouves l’enveloppe du brevet.'
      }
    ];
  }
};
