import {measureTopics} from './mesure-fiches.mjs';
export const collections=['nombres','livrets','fractions','calcul','puissances','algèbre','équations','proportions','fonctions','hasard','géométrie','transformations','espace','mesures','théorèmes','logique'];
export const pilots=[
 {id:'relatifs',title:'Additionner des nombres relatifs',collection:'nombres',words:'calcul avec des moins signe négatif positif droite numérique opposés ascenseur',requirements:['signe','droite'],related:['fractions'],description:'Avance ou recule sur une droite numérique.',activities:[]},
 {id:'fractions',title:'Additionner des fractions',collection:'fractions',words:'mettre au même dénominateur addition fraction amplifier simplifier parts numérateur',requirements:['fraction','equivalence','multiple'],related:['proportionnalite'],description:'Additionne des parts de même taille.',activities:[['Les maîtres des fractions','../maitres-des-fractions/']]},
 {id:'distributivite',title:'Comprendre la distributivité',collection:'algèbre',words:'enlever les parenthèses développer facteur calcul littéral distribuer produit',requirements:['produit','expression'],related:['relatifs'],description:'Vois comment un facteur se répartit entre les termes.',activities:[['Le maître des livrets','../maitre-des-livrets/']]},
 {id:'proportionnalite',title:'Comprendre la proportionnalité',collection:'proportions',words:'règle de trois passage unité prix tableau proportionnel coefficient pourcentage',requirements:['division','fraction'],related:['fractions'],description:'Fais varier des quantités et le prix en CHF.',activities:[]},
 {id:'pythagore',title:'Le théorème de Pythagore',collection:'théorèmes',words:'trouver le côté d’un triangle rectangle hypoténuse racine carrée longueur aire carré',requirements:['angle','carre','racine'],related:['distributivite'],description:'Relie les aires de trois carrés aux côtés du triangle.',activities:[]}
];
export const available=[...pilots,...measureTopics];
const entries=[
 ['signe','Signe et opposé','nombres','positif négatif zéro','notion','Un nombre négatif est inférieur à zéro. Deux opposés ont la même distance à zéro.'],
 ['droite','Droite numérique','nombres','graduation abscisse','savoir-faire','Sur une droite orientée vers la droite, les nombres grandissent en allant à droite.'],
 ['fraction','Numérateur et dénominateur','fractions','partage unité','notion','Le dénominateur donne le nombre de parts égales dans une unité. Le numérateur compte les parts prises.'],
 ['equivalence','Fractions équivalentes','fractions','amplifier simplifier','savoir-faire','Multiplier ou diviser les deux termes par le même entier non nul, lorsque les divisions sont exactes, conserve la valeur.'],
 ['multiple','Multiples communs','nombres','PPCM divisible','stratégie','Un multiple commun de 4 et 6 est 12. Il est divisible à la fois par 4 et par 6.'],
 ['produit','Produit et facteurs','calcul','multiplication produit','notion','Dans 4 × 7, 4 et 7 sont les facteurs. Le produit vaut 28.'],
 ['expression','Expressions littérales','algèbre','lettre variable','notion','Une lettre représente un nombre. Dans 3x, le nombre x est multiplié par 3.'],
 ['division','Quotient et passage à l’unité','proportions','diviser unité','stratégie','Si quatre unités coûtent 12 CHF au même prix pièce, 12 ÷ 4 donne le prix de l’unité.'],
 ['angle','Angles droits','géométrie','90 degrés angle','notion','Un angle droit mesure 90°. Dans un triangle rectangle, un petit carré indique souvent cet angle.'],
 ['carre','Carré d’un nombre','puissances','exposant aire','notion','Le carré d’un nombre est son produit par lui-même. Pour 7, on écrit 7² = 49.'],
 ['racine','Racine carrée','puissances','radical inverse carré','notion','√49 est le nombre positif ou nul dont le carré vaut 49. Ici, c’est 7.'],
 ['diviseurs','Diviseurs et critères','nombres','division divisibilité','savoir-faire'],
 ['premiers','Nombres premiers','nombres','factorisation décomposition','notion'],
 ['livrets','Produits et quotients usuels','livrets','tables','savoir-faire'],
 ['fraction-comparer','Comparer des fractions','fractions','ordre comparer','savoir-faire'],
 ['fraction-produit','Multiplier des fractions','fractions','produit fraction','savoir-faire'],
 ['priorites','Priorités opératoires','calcul','parenthèses calcul','stratégie'],
 ['puissances','Puissances et écriture scientifique','puissances','exposant','savoir-faire'],
 ['factoriser','Factoriser une expression','algèbre','facteur commun','savoir-faire'],
 ['equation','Équations du premier degré','équations','inconnue solution','savoir-faire'],
 ['echelle','Échelles, vitesses et pourcentages','proportions','échelle pourcent','savoir-faire'],
 ['graphique','Lire et tracer un graphique','fonctions','coordonnées axes','savoir-faire'],
 ['fonction','Fonctions et variations','fonctions','image antécédent','notion'],
 ['statistique','Représenter des données','hasard','fréquence moyenne médiane','savoir-faire'],
 ['probabilite','Probabilité d’un événement','hasard','chance équiprobabilité','notion'],
 ['triangles','Triangles et quadrilatères','géométrie','figures polygones','notion'],
 ['cercle','Cercle et disque','géométrie','rayon diamètre','notion'],
 ['symetries','Symétries, rotations et translations','transformations','axe centre vecteur','savoir-faire'],
 ['similitude','Agrandissements et réductions','transformations','homothétie','notion'],
 ['solides','Solides, patrons et vues','espace','prisme cylindre pyramide','savoir-faire'],
 ['aires','Périmètres et aires','mesures','surface contours','savoir-faire'],
 ['volumes','Volumes et capacités','mesures','litres centimètres cubes','savoir-faire'],
 ['thales','Thalès et rapports de longueurs','théorèmes','parallèles','théorème'],
 ['logique','Condition et contre-exemple','logique','si alors implication','stratégie']
];
export const inventory=[
 ...available.map(x=>({...x,type:'savoir-faire',development:'Prête pour un test en classe',validation:'À observer'})),
 ...entries.map(([id,title,collection,words,type,recap])=>({id,title,collection,words,type,recap,requirements:[],related:[],activities:[],development:'À construire',validation:'À vérifier'}))
];
const enrich={
 diviseurs:[[],['multiple','premiers'],[['Les maîtres des nombres','../maitres-des-nombres/']]],
 premiers:[['diviseurs'],['multiple'],[['Les maîtres des nombres','../maitres-des-nombres/']]],
 livrets:[['produit'],['division'],[['Le maître des livrets','../maitre-des-livrets/']]],
 'fraction-comparer':[['fraction','equivalence'],['fractions'],[['Les maîtres des fractions','../maitres-des-fractions/']]],
 'fraction-produit':[['fraction','produit'],['equivalence'],[['Les maîtres des fractions','../maitres-des-fractions/']]],
 priorites:[['produit'],['distributivite']],puissances:[['produit','carre'],['racine']],
 factoriser:[['expression','distributivite'],['equation']],equation:[['expression','relatifs'],['factoriser']],
 echelle:[['proportionnalite'],['division']],graphique:[['droite'],['fonction']],fonction:[['graphique'],['proportionnalite']],
 statistique:[['fraction'],['probabilite']],probabilite:[['fraction'],['statistique']],
 triangles:[['angle'],['pythagore']],cercle:[['angle'],['aires']],symetries:[['triangles'],['similitude']],
 similitude:[['proportionnalite'],['thales']],solides:[['aires'],['volumes']],aires:[['produit'],['volumes']],
 volumes:[['aires'],['solides']],thales:[['proportionnalite','triangles'],['similitude']],logique:[[],['pythagore']]
};
for(const item of inventory){
 if(enrich[item.id]){
  const [requirements,related,activities=[]]=enrich[item.id];
  Object.assign(item,{requirements,related,activities});
 }
}
export const lookup=Object.fromEntries(inventory.map(item=>[item.id,item]));
