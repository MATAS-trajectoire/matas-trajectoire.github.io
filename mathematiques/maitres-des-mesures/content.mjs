export const reference={
 longueur:{title:'Convertir des longueurs',value:'3,45',from:'m',to:'cm',example:'3,45 m = 345 cm',
 formal:'Une longueur mesure une distance. Le mètre (m) sert de référence. Entre deux unités voisines du tableau, le rapport est 10.',
 other:'Place le chiffre 3 dans la colonne m. Les chiffres 4 et 5 occupent les colonnes dm et cm. Quand le centimètre devient l’unité, lis 345.',
 simple:'Une règle d’un mètre contient 100 centimètres. Ton trait reste aussi long quand tu comptes cent petits morceaux au lieu d’un grand.',
 trap:'8 cm = 0,08 m. De cm à m, divise par 100. Le zéro des dixièmes indique qu’il n’y a aucun décimètre entier.',
 steps:['Place le chiffre des unités dans la colonne de départ.','Repère la colonne d’arrivée. Ici, cm est deux places à droite de m.','Lis 345 cm. La distance mesurée reste la même.']},
 masse:{title:'Convertir des masses',value:'0,07',from:'kg',to:'g',example:'0,07 kg = 70 g',
 formal:'La masse indique une quantité de matière. Un kilogramme vaut 1000 grammes. La tonne vaut 1000 kg et le quintal vaut 100 kg.',
 other:'Place 0 dans kg. Les deux chiffres après la virgule se placent dans hg et dag. Pour lire en g, complète la colonne g avec un zéro.',
 simple:'Un paquet de farine d’un kilogramme contient 1000 grammes. La farine pèse la même chose sur une balance graduée en grammes.',
 trap:'2,005 kg = 2005 g. Les deux zéros écrits dans le nombre indiquent l’absence d’hectogrammes et de décagrammes.',
 steps:['Place le premier zéro dans kg.','Place 0 dans hg et 7 dans dag.','Complète la colonne g avec 0 et lis 70 g.']},
 capacite:{title:'Convertir des capacités',value:'1250',from:'mL',to:'L',example:'1250 mL = 1,25 L',
 formal:'La capacité indique combien de liquide un récipient peut contenir. Un litre (L) vaut 1000 millilitres (mL).',
 other:'Place le dernier zéro de 1250 dans mL. Place ensuite 5 dans cL, 2 dans dL et 1 dans L. Lis 1,250 L, ce qui vaut 1,25 L.',
 simple:'Deux verres de 500 mL remplissent une bouteille d’un litre. L’eau reste la même quand tu changes l’unité qui sert à la compter.',
 trap:'750 mL = 0,75 L. Il faut diviser par 1000, car chaque litre regroupe 1000 mL.',
 steps:['Place le zéro des unités dans mL.','En allant à gauche, place 5 dans cL, 2 dans dL, puis 1 dans L.','Lis 1,250 L. Le zéro final peut s’enlever dans le résultat.']}
};
Object.assign(reference,{
 aire:{title:'Convertir des aires',value:'2,35',from:'m²',to:'dm²',example:'2,35 m² = 235 dm²',
 formal:'L’aire mesure une surface. Entre deux unités carrées voisines, le rapport est 100. Un centiare (ca) vaut 1 m², un are (a) vaut 100 m² et un hectare (ha) vaut 10 000 m².',
 other:'De m² à cm², traverse deux groupes de deux cases. Multiplie donc par 10 000. Par exemple, 2,35 m² = 23 500 cm².',
 simple:'Un carré de 1 dm de côté contient dix rangées de dix carrés de 1 cm de côté. Cela fait 100 cm².',
 trap:'450 cm² ne donnent pas 45 dm². Un dm² contient 100 cm². Divise 450 par 100.',
 steps:['Repère l’unité de départ et celle d’arrivée.','Compte deux positions par changement d’unité carrée.','Choisis le sens. Ici, multiplier par 100 donne 235 dm².']},
 volume:{title:'Convertir des volumes',value:'2,35',from:'m³',to:'dm³',example:'2,35 m³ = 2 350 dm³',
 formal:'Le volume mesure la place occupée dans l’espace. Entre deux unités cubiques voisines, le rapport est 1 000.',
 other:'De m³ à cm³, traverse deux groupes de trois cases. Cela fait six positions de virgule. Par exemple, 2,35 m³ = 2 350 000 cm³.',
 simple:'Une couche d’un cube de 1 dm de côté contient 100 petits cubes de 1 cm de côté. Il faut dix couches pour remplir le grand cube.',
 trap:'450 cm³ ne donnent pas 4,5 dm³. Un dm³ contient 1 000 cm³. Divise 450 par 1 000.',
 steps:['Repère les unités cubiques.','Compte trois positions par changement d’unité.','De m³ à dm³, multiplie 2,35 par 1 000.']},
 pont:{title:'Relier volumes et capacités',value:'750',from:'mL',to:'dm³',example:'750 mL = 0,75 dm³',
 formal:'1 dm³ = 1 L, 1 cm³ = 1 mL et 1 m³ = 1 000 L. Le volume intérieur d’un récipient fixe sa capacité.',
 other:'Pour passer de 750 mL à des dm³, exprime d’abord 750 mL en litres. Tu obtiens 0,75 L, donc 0,75 dm³.',
 simple:'Un récipient cubique de 1 dm de côté intérieur contient 1 litre. Deux récipients identiques contiennent 2 litres.',
 trap:'Ne confonds pas dm³ et m³. Un m³ contient 1 000 dm³ et correspond à 1 000 L.',
 steps:['Repère une correspondance de référence.','Convertis si nécessaire dans la même famille.','Remplace les litres par autant de dm³.']}
});
export const activityNames={
 tableau:'Le tableau magique',virgule:'Le maître de la virgule',convertir:'Le convertisseur',unite:'L’unité disparue',
 comparer:'Le comparateur',estimer:'La bonne unité',reparer:'Le réparateur de mesures',problemes:'Les mesures dans la vraie vie',pont:'Le pont des mesures'
};
