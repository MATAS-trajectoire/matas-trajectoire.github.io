import {measureLessons} from './mesure-fiches.mjs';
export const lessons={
 ...measureLessons,
 relatifs:{
  formal:'Un nombre relatif est situé par rapport à zéro. Pour calculer a + b, pars de a et déplace-toi de b unités : à droite si b est positif, à gauche s’il est négatif. Ajouter zéro laisse le point en place.',
  rule:'Même signe : additionne les distances à zéro et garde le signe. Signes opposés : soustrais les distances et garde le signe du nombre le plus éloigné de zéro. Deux opposés donnent zéro.',
  example:'−6 + 2 = −4.',
  other:'Pour −3 + 8, les trois premières unités du déplacement te ramènent à zéro. Il reste cinq unités vers la droite. Le résultat est +5.',
  simple:'Tu es au sous-sol −2. Tu montes d’un étage : tu arrives à −1. Si tu descends de trois étages, tu arrives à −5. L’étage est le nombre de départ et le trajet est le nombre ajouté.',
  visual:'Le déplacement se lit depuis le premier nombre. Dans le dessin, le point d’arrivée donne la somme.',
  steps:['Pars de −5 pour calculer −5 + 7.','Avance de cinq unités pour atteindre zéro.','Avance encore de deux unités : la somme est 2.'],
  traps:[['−3 + (−4) = 1','Le second nombre est négatif. Déplace-toi de quatre unités vers la gauche : −7.','À partir de −3, dans quel sens va le déplacement ?'],['−9 + 3 = −12','Les nombres ont des signes différents. Le déplacement de 3 rapproche de zéro : −6.','Le résultat est-il entre −9 et 0 ?']]
 },
 fractions:{
  formal:'Une fraction compte des parts de même taille d’une unité. Pour additionner les fractions, exprime-les avec un dénominateur commun ; additionne ensuite les numérateurs.',
  rule:'Si a et c sont deux nombres entiers et b un entier positif, a/b + c/b = (a + c)/b. Pour des dénominateurs différents, commence par amplifier les fractions.',
  example:'1/4 + 1/6 = 3/12 + 2/12 = 5/12.',
  other:'Pour 1/3 + 1/4, prends deux bandes de même longueur et partage chacune en douzièmes. Un tiers occupe 4 douzièmes et un quart en occupe 3, donc leur somme occupe 7 douzièmes.',
  simple:'Tu as deux tablettes de chocolat identiques. Dans la première, prends une moitié. Dans l’autre, prends un quart. Coupe ta moitié en deux quarts et ajoute l’autre quart. Tu as trois quarts d’une tablette. Le mot « quart » désigne la taille des parts.',
  visual:'Chaque contour correspond à une unité. Affiche le quadrillage commun et observe que la longueur colorée est conservée.',
  steps:['Pour 2/5 + 1/2, choisis 10, multiple de 5 et de 2.','Multiplie par 2 les deux termes de 2/5. Multiplie par 5 les deux termes de 1/2.','Additionne 4/10 et 5/10. Tu obtiens 9/10.'],
  traps:[['1/2 + 1/3 = 2/5','Les demi-parts et les tiers n’ont pas la même taille. Écris 3/6 + 2/6 = 5/6.','Quel découpage convient aux deux bandes ?'],['2/3 = 2/6','Tu as changé la taille des parts. Double aussi le nombre de parts : 2/3 = 4/6.','En découpant chaque tiers en deux, combien de sixièmes donnent deux tiers ?']]
 },
 distributivite:{
  formal:'Développer transforme un produit contenant une somme ou une différence en somme ou différence de produits. Le facteur extérieur multiplie chaque terme.',
  rule:'Pour tous nombres a, b et c, a(b + c) = ab + ac et a(b − c) = ab − ac.',
  example:'5(x − 2) = 5x − 10.',
  other:'Imagine un rectangle de hauteur 4 et de largeur 3 + 5. Coupe sa largeur après 3 unités. L’aire totale 4 × 8 s’obtient aussi en additionnant 4 × 3 et 4 × 5.',
  simple:'Dans chaque sachet, il y a deux pommes et une poire. Avec trois sachets, il y a six pommes et trois poires. Tu as multiplié chaque quantité par trois. C’est distribuer le facteur trois.',
  visual:'Compare l’aire du rectangle avec la somme des aires de ses deux parties.',
  steps:['Repère le facteur extérieur de −3(x − 4) : c’est −3.','Multiplie x par −3, puis −4 par −3.','Ajoute les deux produits ; le résultat développé est −3x + 12.'],
  traps:[['3(x + 5) = 3x + 5','5 est aussi multiplié par 3 : 3x + 15.','Remplace x par 0 dans les deux expressions.'],['−2(x − 3) = −2x − 6','Le produit de deux facteurs négatifs est positif : −2 × (−3) = 6.','Quel est le signe de −2 × (−3) ?']]
 },
 proportionnalite:{
  formal:'Deux grandeurs sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par un même nombre, le coefficient de proportionnalité.',
  rule:'Si q est la quantité et k le prix unitaire, le prix p est p = k × q. Sur un graphique usuel, les points appartiennent à une droite passant par l’origine.',
  example:'4 cahiers à 2,50 CHF coûtent 10 CHF.',
  other:'Six cahiers coûtent 15 CHF. Divise 15 par 6 pour obtenir 2,50 CHF par cahier. Ensuite multiplie ce prix par la quantité voulue.',
  simple:'Une pomme coûte 2 francs. Deux pommes coûtent 4 francs et trois pommes 6 francs. Si tu prends deux fois plus de pommes, tu paies deux fois plus. Le prix d’une pomme est le coefficient.',
  visual:'Ajoute des frais fixes, puis observe le prix pour zéro article et la position du graphique.',
  steps:['À prix unitaire constant, huit billets coûtent 24 CHF.','Divise par huit : un billet coûte 3 CHF.','Multiplie par cinq : cinq billets coûtent 15 CHF.'],
  traps:[['Un prix de 3 CHF par article avec 5 CHF de livraison est proportionnel.','Même à zéro article, la formule donne un coût fixe de 5 CHF. Le rapport prix/quantité varie.','Doubler le nombre d’articles double-t-il le total ?'],['Si 2 articles coûtent 6 CHF, 4 articles coûtent 8 CHF.','La quantité a été multipliée par 2. Le prix doit aussi être multiplié par 2 dans une situation proportionnelle.','Quel est le prix de chaque article ?']]
 },
 pythagore:{
  formal:'Dans un triangle rectangle, l’hypoténuse est le côté opposé à l’angle droit. Son carré est égal à la somme des carrés des deux autres côtés.',
  rule:'Si a et b sont les longueurs des côtés de l’angle droit et c celle de l’hypoténuse, alors c² = a² + b².',
  example:'Pour des côtés de 5 cm et 12 cm, c = √(25 + 144) = 13 cm.',
  other:'Chaque côté sert de base à un carré. Si deux petits carrés ont pour aires 9 cm² et 16 cm², le grand carré a pour aire 25 cm². Son côté mesure donc 5 cm.',
  simple:'Une échelle, le sol et un mur vertical forment un triangle rectangle quand le sol est horizontal. L’échelle est en face du coin droit. Les deux carrés sur le mur et le sol ont ensemble la même aire que le carré sur l’échelle. Le côté de ce dernier carré est l’hypoténuse.',
  visual:'Les carrés sont construits sur les trois côtés. Leurs aires illustrent le théorème pour le triangle choisi.',
  steps:['Le triangle est rectangle. L’hypoténuse mesure 10 cm et un côté mesure 6 cm.','Déduis le carré du côté inconnu : 10² − 6² = 64 cm².','Prends la racine carrée : le côté mesure 8 cm.'],
  traps:[['Les côtés de 3 cm et 4 cm donnent une hypoténuse de 7 cm.','Additionne les carrés : 9 + 16 = 25. L’hypoténuse mesure √25 = 5 cm.','25 est-il une aire ou une longueur ?'],['On peut appliquer le calcul à n’importe quel triangle.','Ce théorème exige un angle droit. Repère le codage ou une indication de l’énoncé.','Où l’angle droit est-il indiqué ?']]
 }
};
