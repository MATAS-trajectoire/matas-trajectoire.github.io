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
