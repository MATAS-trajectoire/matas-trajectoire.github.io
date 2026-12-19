export const functions = {
  s: ['Sujet', 'Le sujet commande l’accord du verbe.', 'Cherche quel groupe commande l’accord du verbe. Essaie de le remplacer par il, elle, ils ou elles.', 'Les deux coureuses arrivent. → Elles arrivent. → La coureuse arrive.'],
  d: ['CVD', 'Le complément de verbe direct complète le verbe sans préposition dans les constructions étudiées.', 'Cherche ce que le verbe complète directement. Essaie un remplacement par le, la ou les.', 'Léa regarde les étoiles. → Léa les regarde.'],
  i: ['CVI', 'Le complément de verbe indirect est lié à une construction du verbe, souvent avec à ou de.', 'Observe la construction du verbe et essaie un remplacement par lui, leur, y ou en, selon le sens.', 'Malo téléphone à sa grand-mère. → Malo lui téléphone.'],
  p: ['CP', 'Le complément de phrase précise les circonstances de l’événement.', 'Essaie de déplacer le groupe. Vérifie aussi ce qu’il précise dans l’ensemble de la phrase.', 'Les enfants jouent après l’école. → Après l’école, les enfants jouent.'],
  a: ['Attribut du sujet', 'L’attribut décrit ou identifie le sujet par l’intermédiaire d’un verbe attributif.', 'Observe si le groupe décrit le sujet ou désigne une autre personne ou chose.', 'Son frère est un excellent cuisinier. → Son frère l’est.'],
  n: ['Complément du nom', 'Le complément du nom précise un nom à l’intérieur d’un groupe.', 'Cherche le nom précisé. Déplace ou remplace le groupe entier pour observer ce qui reste ensemble.', 'Le frère de Clara prépare son sac. → Il prépare son sac.'],
  v: ['Verbe conjugué', 'Repérer le verbe prépare l’analyse des fonctions. Le verbe peut avoir plusieurs éléments.', 'Change le temps de la phrase pour repérer la forme verbale.', 'Maya vérifie ses freins. → Maya a vérifié ses freins.'],
  g: ['Limites des groupes', 'Les mots d’un groupe fonctionnent ensemble.', 'Essaie de remplacer le groupe entier par un pronom ou de déplacer le groupe entier.', 'Le frère de Clara prépare son sac. → Il prépare son sac.'],
  c: ['Classe et fonction', 'La classe indique la nature du groupe. La fonction indique son rôle dans la phrase.', 'Compare le rôle du même groupe dans deux phrases.', 'Le petit chien court. → sujet. Je regarde le petit chien. → CVD.'],
};
export const levels = ['Les fondations','On complète le verbe','On enrichit la phrase','On approfondit','Au cœur des groupes','On maîtrise'];
export const levelFocus = [['v','s','g'],['d','i'],['p','d','i'],['a','d'],['n','g','c'],Object.keys(functions)];
export const introduced = [1,2,2,3,4,5,1,1,5];
const wordPattern = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;

export function annotate(id, level, source) {
  const groups = [];
  let text = '';
  for (const raw of source.split('|')) {
    const [code, value] = raw.split(':');
    if (!functions[code]) throw Error('Étiquette inconnue : '+code);
    const clean = value.replace(/\[([^\]]+)\]/g,'$1');
    if (text && !/[’'-]$/.test(text)) text += ' ';
    const start = text.length;
    text += clean;
    const end = text.length - (/[,.?!]$/.test(clean) ? 1 : 0);
    const group = {id:groups.length, role:code, start, end, parent:null};
    groups.push(group);
    for (const nested of value.matchAll(/\[([^\]]+)\]/g)) {
      groups.push({id:groups.length,role:'n',start:start+nested.index,end:start+nested.index+nested[1].length,parent:group.id});
    }
  }
  if (!/[.!?]$/.test(text)) text += '.';
  const words = [...text.matchAll(wordPattern)].map((m,i)=>({id:i,text:m[0],start:m.index,end:m.index+m[0].length}));
  const verbs = groups.filter(g=>g.role==='v').map(g=>g.id);
  for (const g of groups) {
    g.words = words.filter(w=>w.start>=g.start&&w.end<=g.end).map(w=>w.id);
    g.governs = ['s','d','i','a'].includes(g.role) ? verbs[0] : g.parent;
  }
  return {id,level,text,words,groups,verbs};
}

const sections = [
`s:Le jeune cycliste|v:roule
s:Deux oiseaux|v:s’envolent
s:Notre équipe|v:progresse
s:Le bus|v:redémarre
s:Une vitre|v:tremble
s:Maya|v:hésite
s:Les élèves|v:patientent
s:Le téléphone|v:vibre
s:Ton casque|v:glisse
s:Les lumières|v:s’éteignent
s:Un petit chien|v:aboie
s:Le public|v:applaudit
s:Elle|v:sourit
s:Les deux explorateurs|v:avancent
s:Cette porte|v:grince
s:Ils|v:discutent
s:La jeune musicienne|v:répète
s:Un orage|v:approche
s:Les premières feuilles|v:tombent
s:Les deux copines|v:se sont retrouvées
s:Noah|v:a sursauté
s:La rame|v:est repartie
s:Les voisins|v:se saluent
s:Le vieux plancher|v:craque
s:Les chaussures neuves|v:grincent
s:Mon ordinateur|v:redémarre
s:Les vagues|v:moutonnent
s:Le moteur|v:cogne
s:La neige|v:fond
s:Les jeunes pousses|v:grandissent`,
`s:Léa|v:regarde|d:les étoiles
s:Malo|v:téléphone|i:à sa grand-mère
s:Noah|v:range|d:son casque
s:Le groupe|v:discute|i:du programme
s:La gardienne|v:attrape|d:le ballon
s:Nora|v:écrit|i:à son cousin
s:Le jardinier|v:arrose|d:les fleurs
s:Lina|v:répond|i:à ses amis
s:Le public|v:attend|d:les musiciens
s:Le club|v:manque|i:de matériel
s:Zoé|v:confie|d:les clés|i:à sa voisine
s:Le prof|v:prête|d:un roman|i:à Mila
s:Mon frère|v:emprunte|d:un dictionnaire|i:à Nora
s:Léo|v:choisit|d:un morceau
s:La randonneuse|v:rêve|i:de vacances
s:Tom|v:envoie|d:une photo|i:à sa sœur
s:Sam|v:prépare|d:ses affaires
s:Les joueurs|v:parlent|i:du tournoi
s:Le technicien|v:répare|d:la console
s:Elle|i:lui|v:sourit
s:Je|d:les|v:écoute
s:Nous|i:leur|v:écrivons
s:Ces élèves|d:le|v:connaissent
s:Le facteur|v:remet|d:un colis|i:à Alex
s:Le petit chien|v:poursuit|d:le chat
s:Le chat|v:observe|d:le petit chien
s:Cette histoire|v:amuse|d:les enfants
s:Les enfants|v:racontent|d:cette histoire
s:Elle|v:pense|i:à Paris
s:Je|v:parle|i:de mon projet`,
`p:Chaque matin,|s:le jeune cycliste|v:vérifie|d:ses freins|p:dans le garage
s:Les enfants|v:jouent|p:après l’école
p:À Paris,|s:elle|v:retrouve|d:ses amis
p:Après le concert,|s:la foule|v:se disperse
s:Nous|v:retrouvons|d:Sam|p:devant le cinéma
p:Ce soir,|s:la patinoire|v:ferme
s:Le groupe|v:discute|i:du programme|p:pendant la pause
p:Sur la terrasse,|s:Nora|v:lit|d:une BD
s:On|v:entend|d:la musique|p:depuis le quai
p:En hiver,|s:le lac|v:gèle
s:Le public|v:applaudit|p:à la fin du morceau
s:Les élèves|v:patientent|p:devant la salle
p:Au lever du jour,|s:les marcheurs|v:repartent
s:Le réalisateur|v:filme|d:la scène|p:dans la cour
p:Les jours de pluie,|s:Maya|v:prend|d:le bus
s:Le professeur|v:parle|i:du règlement|p:avant le match
s:Lina|v:répond|i:à son cousin|p:pendant le trajet
p:Au gymnase,|s:les arbitres|v:attendent|d:les équipes
s:Les grands rideaux|v:tremblent|p:à chaque rafale
p:Près du lac,|s:une chouette|v:hulule
p:Dans l’atelier,|v:ronronne|s:une vieille imprimante
p:Au fond de la salle|v:discutent|s:deux anciennes élèves
s:Je|d:les|v:écoute|p:dans le train
p:Après la pluie,|s:le chemin|v:sèche
s:Le robot|v:avance|p:sur le tapis
p:Dans le quartier,|s:le facteur|v:distribue|d:le courrier
s:Le renard|v:observe|d:les poules|p:depuis la forêt
p:À midi,|s:Sam|v:déjeune|p:sur la terrasse
s:Nora|v:appelle|d:ses amis|p:chaque samedi
p:Avant le départ,|s:la guide|v:compte|d:les vélos`,
`s:Son frère|v:est|a:un excellent cuisinier
s:Nous|v:connaissons|d:un excellent cuisinier
s:Les joueuses|v:restent|a:calmes
s:Ce gâteau|v:semble|a:délicieux
s:Maya|v:devient|a:capitaine
s:Ce film|v:paraît|a:drôle
s:Les vestiaires|v:restent|a:ouverts
s:La salle|v:est|a:vide
s:Ce sentier|v:devient|a:étroit
s:Les deux choristes|v:sont|a:prêtes
s:Ses chaussures|v:semblent|a:neuves
s:L’histoire|v:paraît|a:vraie
p:Le soir,|s:les quais|v:deviennent|a:silencieux
s:Ces cartes|v:restent|a:utiles
s:Le bébé panda|v:semble|a:curieux
s:Notre gardien|v:paraît|a:fatigué
s:Le concert|v:est|a:gratuit|p:ce soir
s:Ta proposition|v:semble|a:réaliste
s:Notre équipe|v:reste|a:motivée
s:Le message|v:paraît|a:urgent
s:Ses réponses|v:sont|a:précises
s:Le lac|v:paraît|a:immense
s:Le hall|v:reste|a:sombre
s:Les rues|v:deviennent|a:glissantes
s:Notre chat|v:est|a:un vrai acrobate
s:Nous|v:admirons|d:un vrai acrobate
s:Ce dessin|v:est|a:une caricature
s:La dessinatrice|v:vend|d:une caricature
s:Cette cabane|v:devient|a:un refuge
s:Les randonneurs|v:cherchent|d:un refuge`,
`s:Le frère [de Clara]|v:prépare|d:son sac
s:Le couvercle [de la boîte]|v:coince
s:Le toit [du gymnase]|v:fuit
s:Le rideau [du cinéma]|v:se lève
s:Le remplaçant [de Tom]|v:arrive
s:Le téléphone [de Nora]|v:sonne
s:La lumière [du couloir]|v:clignote
s:La fermeture [du sac]|v:résiste
s:Le dessin [de Zoé]|v:plaît|i:à Lina
s:Les feuilles [du chêne]|v:rougissent
s:Les clés [du local]|v:disparaissent
s:Le filet [du but]|v:se déchire
s:Le début [du film]|v:intrigue|d:les élèves
s:Les freins [du vélo]|v:grincent
s:La recette [de Maya]|v:surprend|d:le jury
s:Le câble [du projecteur]|v:traîne|p:sous la table
s:Une photo [du tournoi]|v:illustre|d:l’article
s:Le panneau [de la gare]|v:affiche|d:un retard
s:Le logo [de l’association]|v:surprend|d:les passants
s:Le bruit [des travaux]|v:gêne|d:les voisins
s:Noah|v:emprunte|d:la guitare [de son cousin]
s:Zoé|v:nettoie|d:la serrure [du casier]
s:Nous|v:installons|d:le projecteur [du club]
s:Le frère [de Lina]|v:cherche|d:son bonnet
s:Les amis [de Leo]|v:organisent|d:une surprise
s:La porte [du local]|v:reste|a:fermée
s:Le sol [du vestiaire]|v:devient|a:glissant
s:La tenue [de scène]|v:paraît|a:confortable
s:L’affiche [du festival]|v:attire|d:les regards
s:Les résultats [du vote]|v:surprennent|d:le comité`
];
export const corpus = sections.flatMap((block,i)=>block.split('\n').map((row,j)=>annotate('p'+(i+1)+'-'+(j+1),i+1,row)));
export const lookup = Object.fromEntries(corpus.map(p=>[p.id,p]));
export const surface = (p,g)=>p.text.slice(g.start,g.end);
export const contrasts = [
 ['2-25','s','2-26','d'],['2-27','s','2-28','d'],['2-29','i','3-3','p'],
 ['4-1','a','4-2','d'],['4-25','a','4-26','d'],['4-27','a','4-28','d'],['4-29','a','4-30','d'],
];
for (const pair of contrasts) { pair[0]='p'+pair[0]; pair[2]='p'+pair[2]; }
const comparisons = `s:Le dernier bus|v:arrive>s:Nous|v:attendons|d:le dernier bus
s:Les nuages|v:s’éloignent>s:Eli|v:photographie|d:les nuages
s:Notre équipe|v:gagne>s:Le public|v:encourage|d:notre équipe
s:Ses amis|v:arrivent>s:Noah|v:invite|d:ses amis
s:Le feu|v:crépite>s:Maya|v:allume|d:le feu
s:Un petit chien|v:trottine>s:Une enfant|v:caresse|d:un petit chien
s:Les joueurs|v:s’avancent>s:La coach|v:réunit|d:les joueurs
s:L’alarme|v:retentit>s:Le gardien|v:entend|d:l’alarme
s:La petite lampe|v:clignote>s:Eli|v:répare|d:la petite lampe
s:Les cahiers|v:tombent>s:Nora|v:ramasse|d:les cahiers
s:La nouvelle saison|v:commence>s:Tout le monde|v:attend|d:la nouvelle saison
s:Le téléphone|v:sonne>s:Tom|v:décroche|d:le téléphone
s:Le ventilateur|v:grince>s:Sam|v:arrête|d:le ventilateur
s:Cette idée|v:convient|i:au groupe>s:Lina|v:propose|d:cette idée
s:Cette chanson|v:revient>s:Mila|v:chantonne|d:cette chanson
s:Le projecteur|v:s’éteint>s:La concierge|v:débranche|d:le projecteur
s:Le chat|v:ronronne>s:Zoé|v:caresse|d:le chat
s:Ce train|v:repart>s:Alex|v:prend|d:ce train
s:Les vélos|v:avancent>s:Le guide|v:compte|d:les vélos
s:Une sirène|v:retentit>s:Nous|v:entendons|d:une sirène
s:La cloche|v:sonne>s:Le gardien|v:répare|d:la cloche
s:Mon casque|v:glisse>s:Je|v:récupère|d:mon casque
s:Le match|v:commence>s:Sam|v:filme|d:le match
s:La mascotte|v:danse>s:Les élèves|v:cherchent|d:la mascotte
s:Ce personnage|v:est|a:un inventeur>s:Mila|v:interroge|d:un inventeur
s:Cette scène|v:est|a:un rêve>s:Je|v:raconte|d:un rêve
s:Leo|v:est|a:un guide>s:Nora|v:appelle|d:un guide
s:Ce dessin|v:est|a:un cadeau>s:Nous|v:préparons|d:un cadeau
s:La chorale|v:répète>s:Le public|v:écoute|d:la chorale
s:Le chalet [près du lac]|v:est|a:inoccupé>s:Nous|v:pique-niquons|p:près du lac
s:La route [derrière l’école]|v:est|a:fermée>s:Les élèves|v:se retrouvent|p:derrière l’école
s:La cabane [dans la forêt]|v:est|a:abandonnée>s:Deux amis|v:randonnent|p:dans la forêt
s:Elle|v:pense|i:à Lausanne>p:À Lausanne,|s:elle|v:prend|d:le métro`;
for (const [i,row] of comparisons.split('\n').entries()) {
  const [a,b]=row.split('>');
  const [ra,rb]=i>=29&&i<=31?['n','p']:i===32?['i','p']:i>=24&&i<=27?['a','d']:['s','d'];
  const level = ra==='n'?5:ra==='a'?4:ra==='i'?3:2;
  const ids=[a,b].map((line,j)=>{
    const entry=annotate('c'+i+'-'+j,level,line);
    corpus.push(entry);
    lookup[entry.id]=entry;
    return entry.id;
  });
  contrasts.push([ids[0],ra,ids[1],rb]);
}
