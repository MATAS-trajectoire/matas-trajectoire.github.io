const rows=text=>text.trim().split('\n').map(line=>line.split('|'));
export const estimation={
 longueur:rows(`
Longueur d’un crayon neuf|18|cm
Hauteur d’une porte intérieure|2|m
Épaisseur d’une pièce de monnaie|2|mm
Longueur d’un bassin olympique|50|m
Largeur d’un clavier courant|45|cm
Longueur du trajet Lausanne–Genève par la route|65|km
Hauteur d’une chaise d’école, jusqu’à l’assise|45|cm
Largeur d’une carte bancaire|5|cm
Longueur d’un autobus de ville|12|m
Hauteur d’un panier de basket réglementaire|3|m
Longueur d’un pied d’adulte|25|cm
Longueur d’une fourmi ordinaire|5|mm
Longueur d’un terrain de football|100|m
Largeur d’un cahier A4|21|cm
Épaisseur d’une vitre simple|4|mm
Largeur d’une voie routière|3|m
Longueur d’un trajet ferroviaire régional|20|km
Taille d’un enfant à la naissance|50|cm
Longueur d’une guitare adulte|1|m
Diamètre d’un grain de riz cuit|3|mm`),
 masse:rows(`
Masse d’une pomme moyenne|160|g
Masse d’un éléphant adulte|5|t
Masse d’un œuf de poule|60|g
Masse d’un sac de farine familial|1|kg
Masse d’une tablette de chocolat|100|g
Masse d’un vélo de ville|15|kg
Masse d’un chat adulte|4|kg
Masse d’une voiture de tourisme|1500|kg
Masse d’une petite cuillère en acier|25|g
Masse d’un ordinateur portable|2|kg
Masse d’un morceau de sucre|5|g
Masse d’une feuille de papier A4|5|g
Masse d’un nourrisson à la naissance|3|kg
Masse d’un grain de riz cru|25|mg
Masse d’une ancre de petit voilier|10|kg
Masse d’un ballon de football|430|g
Masse d’un cheval adulte|500|kg
Masse d’un pot de confiture plein|500|g
Masse d’une orange moyenne|200|g
Masse d’un sachet de levure|7|g`),
 capacite:rows(`
Capacité d’une cuillère à café|5|mL
Capacité d’une petite bouteille d’eau|50|cL
Capacité d’une baignoire familiale|150|L
Capacité d’une tasse à café|10|cL
Capacité d’un seau de ménage|10|L
Capacité d’une gourde de randonnée|1|L
Capacité d’un gobelet à boire|2|dL
Capacité d’un réservoir de voiture|50|L
Capacité d’une seringue doseuse pour la cuisine|10|mL
Capacité d’une petite brique de jus|200|mL
Capacité d’un arrosoir de jardin|8|L
Capacité d’une pipette de laboratoire scolaire|1|mL
Capacité d’un carton de lait familial|1|L
Capacité d’une cuillère à soupe|15|mL
Capacité d’un verre à eau|25|cL
Capacité d’une cartouche d’encre de stylo-plume|1|mL
Capacité d’un bac d’aquarium domestique|60|L
Capacité d’un verre doseur de cuisine|5|dL
Capacité d’une citerne domestique de récupération d’eau|2|kL
Capacité d’un flacon de parfum|50|mL`)
};
// Rates, totals and differences are authored independently. Each row gives
// one context, quantities with units, an operation and an expected unit.
export const problems={
 longueur:rows(`
Un trajet fait {a} le matin et {b} l’après-midi. Quelle distance au total ?|1,2|km|850|m|+|m
Une latte de {a} est raccourcie de {b}. Quelle longueur reste ?|2|m|35|cm|-|cm
On accole des rubans de {a} et {b}. Quelle longueur totale ?|45|cm|0,8|m|+|cm
Une porte de {a} est surmontée d’une imposte de {b}. Quelle hauteur totale ?|2,04|m|38|cm|+|cm
Après avoir parcouru {b} sur une piste de {a}, quelle distance reste ?|5|km|3200|m|-|m
Un meuble de {a} est séparé du plafond par {b}. Quelle est la hauteur de la pièce ?|185|cm|0,55|m|+|cm
Deux segments alignés mesurent {a} et {b}. Quelle distance entre les extrémités ?|70|mm|4,2|cm|+|mm
Un sentier de {a} est prolongé de {b}. Quelle est sa nouvelle longueur ?|2,75|km|600|m|+|m
Un passage de {a} est bloqué sur {b}. Quelle largeur reste disponible ?|1,2|m|35|cm|-|cm
Un mur de {a} est prolongé par un panneau de {b}. Quelle longueur couvre l’ensemble ?|6|m|1250|mm|+|cm
Un câble de {a} perd {b} dans une coupe. Quelle longueur reste ?|3|m|12|cm|-|m
Une corde de {a} est partagée en tronçons de {b}. Combien de tronçons entiers obtient-on ?|2,4|m|40|cm|/|
Une bordure de {a} est divisée en pièces identiques de {b}. Combien de pièces ?|6|m|75|cm|/|
Chaque bracelet utilise {a} de fil. Combien peut-on en faire avec {b} ?|15|cm|1,5|m|/r|
L’altitude d’un col est de {a}. Un village se trouve {b} plus bas. Quelle est son altitude ?|1,4|km|370|m|-|m
Une clôture est composée de deux parties, {a} et {b}. Quelle est la longueur à peindre ?|4,5|m|280|cm|+|m
Une imprimante décale un dessin de {a} puis encore de {b} dans le même sens. Quel est le décalage total ?|8|mm|1,2|cm|+|mm
Un jardin mesure {a}. On réserve {b} à un passage. Quelle longueur reste-t-il à planter ?|12|m|150|cm|-|m
Une étagère doit occuper {a}. La planche disponible mesure {b}. Quelle longueur faut-il ajouter ?|135|cm|1,1|m|-|cm
Un plongeur remonte de {a}, puis de {b}. De quelle distance est-il remonté ?|0,5|dam|180|cm|+|m`),
 masse:rows(`
Il reste à cuisiner avec un paquet de {a} de farine dont on a utilisé {b}. Quelle masse reste ?|1|kg|350|g|-|g
Une salade contient {a} de pommes et {b} de poires. Quelle masse de fruits ?|0,45|kg|280|g|+|g
Un sac de voyage de {a} reçoit une trousse de {b}. Quelle est sa nouvelle masse ?|7,6|kg|450|g|+|kg
Un colis ne doit pas dépasser {a}. Il pèse {b}. Quelle masse peut-on encore ajouter ?|5|kg|4350|g|-|g
Une boîte vide pèse {b} et pleine {a}. Quelle masse de contenu ?|1,2|kg|180|g|-|g
Une palette transporte {a} de carrelage puis on y ajoute {b}. Quelle charge totale ?|0,8|t|125|kg|+|kg
Une réserve contient {a} de céréales. On retire {b}. Quelle masse reste ?|3|q|40|kg|-|kg
On mélange {a} de graines et {b} de sable. Quelle est la masse totale ?|0,6|kg|75|g|+|g
Un pain de {a} perd {b} à la cuisson. Quelle est sa masse finale ?|0,9|kg|110|g|-|g
Un dispositif contient {a} de métal et {b} de plastique. Quelle est la masse des deux matériaux ?|180|g|32500|mg|+|g
Un dépôt reçoit {a} de sel un jour et {b} le suivant. Quelle masse a été livrée ?|1,5|t|850|kg|+|kg
Un sac de {a} sert à remplir des sachets de {b}. Combien de sachets pleins ?|1,8|kg|150|g|/|
Une pâte de {a} est partagée en portions de {b}. Combien de portions ?|1,2|kg|80|g|/|
Une éprouvette vide pèse 120 g. Une fois remplie, elle pèse 420 g. Quelle est la masse de son contenu ?|420|g|120|g|-|g|sans-consigne
Une coque pèse {a}. L’ajout d’un module de {b} donne quelle masse totale ?|75|g|12000|mg|+|g
Une caisse de marchandises pèse {a} avant qu’on en retire {b}. Quelle est sa masse ensuite ?|2,5|q|37000|g|-|kg
Un cycliste retire un accessoire de {b} d’un vélo de {a}. Quelle masse reste ?|9|kg|250|g|-|kg
Un grenier supporte {a}. Les cartons représentent {b}. Quelle charge reste disponible ?|0,5|t|325|kg|-|kg
Deux échantillons de roche pèsent {a} et {b}. Quelle est leur masse totale ?|1,15|kg|450|g|+|kg
Un conteneur a perdu {b} de sa charge initiale de {a}. Quelle charge reste ?|2|t|7|q|-|kg`),
 capacite:rows(`
Un verre contient {a} et la carafe contient encore {b}. Quelle quantité au total ?|250|mL|0,75|L|+|L
Une bouteille de {a} perd {b} lors du versement. Quelle quantité reste ?|1,5|L|350|mL|-|mL
Un arrosoir de {a} contient déjà {b}. Quelle quantité manque pour le remplir ?|8|L|65|dL|-|L
La soupe associe {a} de bouillon et {b} d’eau. Quelle capacité la casserole doit-elle contenir au minimum ?|75|cL|0,5|L|+|L
Une citerne recueille {a} puis {b} d’eau. Quelle quantité a-t-elle recueillie ?|1,2|kL|350|L|+|L
Un bidon de {a} est vidé de {b}. Quelle quantité reste ?|2|daL|75|dL|-|L
Un thermos de {a} remplit des gobelets de {b}. Combien de gobelets pleins ?|1,2|L|20|cL|/|
Une brique de {a} permet de remplir des verres de {b}. Combien de verres entiers ?|1|L|125|mL|/|
Deux fioles contiennent {a} et {b}. Quelle quantité obtient-on en les réunissant ?|12|mL|1,8|cL|+|mL
Une réserve de {a} remplit des bidons de {b}. Combien de bidons pleins ?|2|hL|10|L|/|
On ajoute {b} d’eau à {a} de jus. Quelle quantité obtient-on ?|0,6|L|45|cL|+|L
Une bouteille de {a} remplit des portions de {b}. Combien de portions ?|750|mL|15|cL|/|
Un cuisinier mesure {a} de lait et en utilise {b}. Quelle quantité garde-t-il ?|6|dL|420|mL|-|mL
Un aquarium est rempli avec {a} le matin et {b} le soir. Combien de liquide a-t-on versé ?|0,4|hL|15|L|+|L
Une machine consomme {a} d’eau au lavage et {b} au rinçage. Quel est le total ?|12|L|65|dL|+|L
Un collecteur contient {a} avant qu’on prélève {b}. Quelle quantité reste ?|1,4|kL|3|hL|-|L
Un récipient contient {a} d’eau. On en retire {b} pour un mélange. Combien reste-t-il ?|1,25|L|37|cL|-|mL
Une boisson demande {a} de sirop pour une portion et {b} d’eau. Quelle mesure obtient-on ?|40|mL|2|dL|+|cL
Un flacon de {a} sert à remplir des pots de {b}. Combien de pots pleins ?|50|cL|0,05|L|/|
Un récupérateur vide reçoit {a} d’eau. On en utilise {b}. Que reste-t-il ?|3|hL|14|daL|-|L`)
};

estimation.aire=rows(`
Surface d’un timbre|6|cm²
Surface d’un écran de téléphone|100|cm²
Surface d’un ticket de caisse court|50|cm²
Surface d’un tapis de yoga|1|m²
Surface au sol d’un ascenseur|2|m²
Surface d’une chambre|12|m²
Surface d’une salle de classe|60|m²
Surface d’un terrain de tennis avec dégagements|600|m²
Surface d’un parc de quartier|2|ha
Surface d’un potager familial|1|a
Surface d’un plateau de bureau|80|dm²
Surface d’une page A4|6|dm²
Surface d’une touche de clavier|2|cm²
Surface d’une tête d’épingle|2|mm²
Surface d’une vigne de quelques parcelles|3|ha`);
estimation.volume=rows(`
Volume d’un petit dé à jouer|2|cm³
Volume d’une gomme d’école|10|cm³
Volume d’un glaçon ordinaire|15|cm³
Volume d’un cube de sucre|1|cm³
Volume d’une brique de construction|2|dm³
Volume intérieur d’une boîte à chaussures|8|dm³
Volume intérieur d’un sac à dos|25|dm³
Volume intérieur d’un coffre de voiture|400|dm³
Volume d’un réfrigérateur familial, à l’intérieur|300|dm³
Volume de l’air dans une chambre|30|m³
Volume intérieur d’une grande benne de chantier|10|m³
Volume d’un chargement de bois pour une maison|4|m³
Volume d’un grain de sable assez gros|1|mm³
Volume d’une bille de verre|2|cm³
Volume intérieur d’un conteneur de transport|30|m³`);
estimation.pont=[
 ...estimation.volume.filter(([, ,u])=>u==='cm³'||u==='dm³').map(([s,n,u])=>[s,n,u==='cm³'?'mL':'L'])
];

problems.aire=rows(`
Un atelier comprend deux pièces de {a} et de {b}. Quelle est leur aire totale ?|24|m²|850|dm²|+|m²
Une parcelle de {a} réserve {b} aux chemins. Quelle aire reste disponible ?|0,8|ha|600|m²|-|m²
Une nappe de {a} est raccourcie en retirant {b} de tissu. Quelle aire reste ?|2,4|m²|35|dm²|-|dm²
On couvre un sol de {a} avec des dalles de {b}. Combien de dalles entières correspondent à cette surface ?|5|m²|25|dm²|/|
Deux communes entretiennent des prairies voisines de {a} et {b}. Quelle aire entretiennent-elles ensemble ?|2,1|ha|6200|m²|+|ha
Une affiche de {a} comporte une photographie de {b}. Quelle aire reste pour le texte ?|50|dm²|800|cm²|-|dm²
Un toit de {a} peut accueillir des panneaux sur {b}. Quelle aire ne sera pas couverte ?|120|m²|4500|dm²|-|m²
Deux feuilles colorées de {a} et {b} sont utilisées sans recouvrement. Quelle aire couvrent-elles ?|6|dm²|350|cm²|+|cm²
Un vignoble de {a} est agrandi de {b}. Quelle aire couvre-t-il désormais ?|4,2|ha|70|a|+|ha
Les fenêtres occupent {b} sur une façade de {a}. Quelle aire de façade faut-il peindre ?|75|m²|950|dm²|-|m²`);
problems.volume=rows(`
Une livraison comprend {a} de sable puis {b} de gravier. Quel volume total est livré ?|1,4|m³|600|dm³|+|m³
Un bloc de bois de {a} est taillé. La chute occupe {b}. Quel volume de bois reste ?|40|dm³|6500|cm³|-|dm³
Deux compartiments de rangement ont des volumes de {a} et {b}. Quel est leur volume total ?|1,5|m³|750|dm³|+|m³
Un bac doit contenir {a} de terre. On y a déjà versé {b}. Quel volume manque ?|0,3|m³|175|dm³|-|dm³
Un sculpteur retire {b} à un bloc de {a}. Quel volume occupe la sculpture ?|12|dm³|2700|cm³|-|dm³
Une bétonnière livre {a} puis {b} de béton. Quel volume est coulé ?|2,25|m³|450|dm³|+|m³
On réunit {a} de billes de verre et {b} de billes de même taille. Quel est leur volume mesuré au total ?|300|cm³|0,45|dm³|+|cm³
Un stock de mousse de {a} est réparti en blocs de {b}. Combien de blocs complets peut-on préparer, sans chute ?|2|m³|125|dm³|/|
Un atelier reçoit deux blocs de liège, de {a} et de {b}. Quel volume occupe le liège ?|8,5|dm³|1200|cm³|+|dm³
Un cube de pâte de {a} perd {b} quand on lui retire un coin. Quel volume conserve-t-il ?|1|dm³|150|cm³|-|cm³`);
problems.pont=rows(`
Un bac peut contenir {a}. On y verse {b}. Quel volume reste libre ?|25|dm³|18|L|-|dm³
Un arrosoir vide reçoit {a} et encore {b}. Quel volume de liquide contient-il ?|2|L|850|cm³|+|L
Un réservoir de {a} est rempli avec {b} d’eau. Quel volume reste disponible ?|1,2|m³|800|L|-|m³
On verse {a} d’eau et {b} de sirop. Quel est le volume total si les volumes s’additionnent ?|450|mL|35|cm³|+|cm³
Une cuve de {a} est vidée de {b}. Quel volume d’eau reste si elle était pleine ?|1,5|m³|280|L|-|L
Une louche de {a} remplit des moules de {b}. Combien de moules pleins obtient-on ?|0,6|L|75|cm³|/|
Un bac de collecte contient {a} de liquide. Une deuxième collecte en ajoute {b}. Quel volume a-t-on recueilli ?|24|dm³|5|L|+|dm³
Une pompe évacue {b} d’un bassin contenant {a}. Quel volume reste ?|0,8|m³|150|L|-|L
Deux cuves d’eau contiennent {a} et {b}. Quel est leur volume d’eau au total ?|2|m³|650|L|+|L
Un pot de {a} contient un objet immergé de {b}. Quel volume d’eau occupe le reste du pot plein ?|1|L|120|cm³|-|mL
Une bouteille contient {a} de jus. On en prélève {b}. Quel volume reste ?|750|mL|300|cm³|-|mL
Un aquarium contient {a} d’eau. On en ajoute {b}. Quel volume d’eau contient-il maintenant ?|32|dm³|8|L|+|L
Une glacière de {a} est occupée sur {b}. Quel volume reste libre ?|48|L|17|dm³|-|dm³
Un tonneau plein contient {a}. On en transvase {b}. Quelle capacité reste occupée ?|120|L|45|dm³|-|L
Un premier pichet contient {a} d’eau. Un second contient {b}. Quel volume a-t-on en tout ?|1,25|L|400|cm³|+|L
Une cuve de pluie contient {a} d’eau. Pour arroser, on utilise {b}. Quel volume reste ?|0,6|m³|170|L|-|L
Une seringue de cuisine contenait {a} d’huile. Elle libère {b}. Quel volume reste dans la seringue ?|20|mL|8|cm³|-|mL
Deux compartiments d’un arrosoir de démonstration contiennent {a} et {b}. Combien de litres peut-on verser au total ?|3|dm³|1500|mL|+|L
Une citerne contient {a} d’eau. On remplit des bidons de {b}. Combien de bidons pleins obtient-on ?|1|m³|20|L|/|
Deux fioles graduées contiennent {a} et {b} du même liquide. Quel est le volume total ?|25|cm³|15|mL|+|cm³`);
