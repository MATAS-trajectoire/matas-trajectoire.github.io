export const motto='Parce que progresser, c’est cool !';
export const grammar={
 n:['Nom','#24558e','Essaie d’ajouter un déterminant à un nom commun.','photo → une photo'],
 d:['Déterminant','#08736e','Change le nombre du groupe nominal et observe le mot qui accompagne le nom.','ce jeu → ces jeux'],
 a:['Adjectif','#71459a','Change le genre ou le nombre du nom et observe l’accord.','un sac noir → des valises noires'],
 v:['Verbe','#a74337','Essaie de changer le temps ou la personne. Un infinitif peut entrer après « va ».','Elle joue → Elle jouait · Elle va jouer'],
 p:['Pronom','#82560e','Cherche qui ou quoi le mot désigne ou reprend.','Maya arrive → Elle arrive'],
 b:['Adverbe','#316a37','Essaie de déplacer ou de retirer le mot. Il peut préciser un verbe, un adjectif ou un autre adverbe.','Sam avance lentement → Sam avance'],
 r:['Préposition','#155461','Observe le complément introduit. Essaie de remplacer le mot par une autre préposition adaptée à la situation.','sous la table → sur la table'],
 c:['Conjonction','#91335f','Repère les éléments reliés. Une conjonction peut coordonner deux éléments ou introduire une subordonnée.','Il joue et il chante. · Je sors quand il fait beau.'],
 i:['Interjection','#515c69','Essaie de la dire seule. Elle peut exprimer une réaction ou servir à appeler.','Ouf ! · Hé !']
};
export const levels=[
 ['Les fondations','ndv'],['On enrichit','ndvap'],['On précise','ndvapbr'],['On complète','ndvapbrci'],
 ['On approfondit','ndvapbrci'],['On applique','ndvapbrci']
];
export const modes=[
 ['chasseur','Le chasseur de mots','Repère les mots de la même classe.'],
 ['tri','Le centre de tri','Classe les mots dans leur phrase.'],
 ['cameleon','Le caméléon grammatical','Observe comment un mot change de classe.'],
 ['intrus','L’intrus','Repère le mot qui change de famille.'],
 ['laboratoire','Le laboratoire des phrases','Construis une phrase et vérifie ses accords.'],
 ['reparateur','Le réparateur de phrases','Repère et répare les accords.']
];
const tok=(text,c)=>({text,c});
const split=(line)=>line.split('|').map(part=>{
 const [text,c]=part.split('~');
 if(c)return tok(text,c);
 return tok(text,null);
});
export const serialize=tokens=>tokens.map(t=>t.text).join(' ').replace(/ ([.,])/g,'$1').replace(/([’']) /g,'$1');
const roots=[
 ['Le','joueur','rapide','attrape','un','ballon','rattrape','lance','pose'],
 ['La','gardienne','attentive','arrête','un','tir','observe','tente','évite'],
 ['Le','cycliste','prudent','vérifie','ses','freins','inspecte','teste','règle'],
 ['La','musicienne','concentrée','répète','un','morceau','écoute','enregistre','joue'],
 ['Le','guitariste','souriant','accorde','une','guitare','prend','range','essaie'],
 ['La','photographe','curieuse','cadre','un','portrait','prépare','imprime','montre'],
 ['Le','dessinateur','patient','trace','un','cercle','dessine','efface','reproduit'],
 ['La','chercheuse','attentive','observe','un','cristal','examine','mesure','déplace'],
 ['Le','technicien','précis','teste','un','capteur','vérifie','branche','remplace'],
 ['La','skateuse','prudente','ajuste','un','casque','inspecte','enfile','attache'],
 ['Le','batteur','énergique','suit','un','rythme','change','reproduit','marque'],
 ['La','voyageuse','organisée','prépare','un','sac','ferme','porte','ouvre'],
 ['Le','jardinier','patient','plante','un','arbre','arrose','observe','déplace'],
 ['La','scientifique','curieuse','allume','une','lampe','branche','vérifie','débranche'],
 ['Le','cuisinier','attentif','lit','une','recette','prépare','modifie','suit'],
 ['La','lectrice','passionnée','ouvre','un','roman','feuillette','emprunte','lit'],
 ['Le','pilote','calme','consulte','une','carte','déplie','vérifie','range'],
 ['La','grimpeuse','prudente','inspecte','une','corde','attache','déroule','range'],
 ['Le','nageur','motivé','enfile','son','bonnet','ajuste','retire','range'],
 ['La','danseuse','motivée','répète','un','pas','montre','essaie','invente'],
 ['Le','bricoleur','habile','fixe','une','étagère','monte','mesure','démonte'],
 ['La','couturière','habile','coupe','un','tissu','plie','mesure','choisit'],
 ['Le','bibliothécaire','attentif','range','un','livre','répare','recouvre','étiquette'],
 ['La','blogueuse','curieuse','rédige','un','article','relit','corrige','publie'],
 ['Le','mécanicien','méthodique','démonte','un','moteur','inspecte','nettoie','remonte']
];

// Each row is a hand-paired, compatible subject, object and verb set.
const frames=[
 x=>[x.det,x.n,x.v,x.od,x.o],
 x=>[x.det,x.n,x.a,x.v,x.od,x.o],
 x=>x.n.text==='danseuse'?[x.det,x.n,x.v,x.od,x.o,tok('ici','b')]:[tok('D’abord','b'),tok(','),tok(x.det.text.toLowerCase(),'d'),x.n,x.v,x.od,x.o],
 x=>[x.p,x.v,x.od,x.o,tok('aujourd’hui','b')],
 x=>[x.det,x.n,x.v2,x.od,x.o,...x.place],
 x=>[tok('Tiens','i'),tok('!'),x.det,x.n,x.v2,x.od,x.o],
 x=>[x.det,x.n,x.a,x.v3,x.od,x.o,tok('et','c'),x.p2,tok(x.gender!=='les'&&/^[aeiouéèê]/i.test(x.v4.text)?'l’':x.gender,'p'),x.v4],
 x=>[x.det,x.n,x.v3,tok('vite','b'),x.od,x.o],
 x=>[tok('Avant','r'),tok('la','d'),tok('pause','n'),tok(','),tok(x.p.text.toLowerCase(),'p'),x.v4,x.od,x.o],
 x=>[tok('Ouf','i'),tok('!'),x.det,x.n,x.v4,x.od,x.o,tok('enfin','b')]
];
const settings=[
 ['sur','le','terrain'],['près de','la','cage'],['dans','le','garage'],['dans','le','studio'],['dans','la','loge'],
 ['dans','son','studio'],['sur','le','papier'],['dans','le','laboratoire'],['dans','le','laboratoire'],['près de','la','rampe'],
 ['dans','le','studio'],['dans','sa','chambre'],['dans','le','jardin'],['dans','le','laboratoire'],['dans','la','cuisine'],
 ['dans','le','train'],['dans','le','hangar'],['près de','la','paroi'],['dans','le','vestiaire'],['dans','le','studio'],
 ['dans','le','garage'],['dans','son','atelier'],['dans','la','bibliothèque'],['dans','sa','chambre'],['dans','le','garage']
];
const rows=roots.map(([det,n,a,v,od,o,v2,v3,v4],i)=>({
 det:tok(det,'d'),n:tok(n,'n'),a:tok(a,'a'),v:tok(v,'v'),v2:tok(v2,'v'),v3:tok(v3,'v'),v4:tok(v4,'v'),od:tok(od,'d'),o:tok(o,'n'),
 p:tok(det==='Le'?'Il':'Elle','p'),p2:tok(det==='Le'?'il':'elle','p'),gender:od==='ses'?'les':od==='une'?'la':'le',place:settings[i].map((text,j)=>tok(text,'rdn'[j]))
}));
const annotated=[
 'Le~d|petit~a|chat~n|noir~a|observe~v|attentivement~b|les~d|oiseaux~n|du~r|jardin~n|.',
 'À~r|Genève~n|,|Zoé~n|a~v|pris~v|des~d|photos~n|.',
 'Hier~b|,|je~p|l’~p|ai~v|vu~v|près de~r|la~d|gare~n|.',
 'Mon~d|porte-clés~n|est~v|tombé~v|sur~r|le~d|quai~n|.',
 'Nora~n|va~v|jouer~v|quand~c|elle~p|aura~v|fini~v|.',
 'L’~d|équipe~n|s’~p|entraîne~v|souvent~b|au~r|stade~n|.',
 'Il~p|parle~v|aux~r|élèves~n|de~r|sa~d|classe~n|.',
 'Hélas~i|!|Le~d|train~n|ne~b|part~v|pas~b|.',
 'Elle~p|range~v|ses~d|affaires~n|.'
].map(split);
// du/au/aux are multi-class units in a one-tile interface, so they are neutral here.
for(const line of annotated)for(const t of line)if(['du','au','aux'].includes(t.text)){t.c=null;t.fused=true;}
export const sentences=[...rows.flatMap(row=>frames.map(f=>f(row).concat(tok('.')))),...annotated].map((tokens,i)=>({id:'phrase-'+i,tokens,text:serialize(tokens)}));
export const sorting=sentences.flatMap(s=>s.tokens.flatMap((t,i)=>t.c?[{id:s.id+'-'+i,s,index:i,c:t.c}]:[]));
// All examples in the contrast bank are written in context.
const contrasts=[
 ['porte','vn','Je * mon sac. / Ferme la *.','Elle * un casque. / La * est ouverte.','Il * un carton. / La * grince.','Je porte → je portais'],
 ['marche','vn','Elle * vite. / Attention à la * !','Sam * dans le parc. / Il monte une *.','Il * en silence. / La * est haute.','Elle marche → elle marchait'],
 ['livre','vn','Elle * un colis. / Je lis un *.','Noah * un meuble. / Le * est neuf.','Il * des repas. / Ce * est drôle.','Elle livre → elle livrait'],
 ['coupe','vn','Elle * le papier. / La * est sur la table.','Il * une ficelle. / Cette * est en métal.','On * les légumes. / La * contient des fruits.','Elle coupe → elle coupait'],
 ['guide','vn','Leo * le groupe. / Ce * connaît la région.','Elle * ses amis. / Le * arrive.','Il * la visite. / Le * répond.','Leo guide → Leo guidait'],
 ['note','vn','Maya * un détail. / Une * suffit.','Il * une adresse. / Cette * est lisible.','Elle * la date. / La * est sur le bureau.','Maya note → Maya notait'],
 ['trace','vn','Elle * une ligne. / Cette * est récente.','Il * un cercle. / La * mène à la porte.','Maya * un trait. / Une * reste sur le mur.','Elle trace → elle traçait'],
 ['réserve','vn','Il * une place. / La * contient des outils.','Elle * un billet. / La * est fermée.','Zoé * une table. / Cette * est pleine.','Il réserve → il réservait'],
 ['vide','va','Mila * son sac. / Son sac est *.','Il * la boîte. / Le carton est *.','Elle * un tiroir. / Le frigo est *.','Mila vide → Mila vidait'],
 ['ferme','va','Nora * la fenêtre. / Le sol est *.','Eli * son carnet. / La pâte reste *.','Elle * la porte. / Il garde un ton *.','Nora ferme → Nora fermait'],
 ['court','va','Il * au stade. / Ce pantalon est *.','Leo * vite. / Le trajet est *.','Noah * dans le pré. / Le film est *.','Il court → il courait'],
 ['dur','ba','Il travaille *. / Le sol est *.','Elle frappe *. / Le pain est *.','Il s’entraîne *. / Le banc est *.','Il travaille dur → il travaille intensément'],
 ['fort','ba','Elle parle *. / Le courant est *.','Il frappe *. / Le bruit est *.','Sam chante *. / Le vent est *.','Elle parle fort → elle parle bruyamment'],
 ['juste','ba','Elle chante *. / Le résultat est *.','Il calcule *. / Son jugement est *.','Elle vise *. / Ce calcul est *.','Elle chante juste → elle chante avec justesse'],
 ['bas','ba','Elle parle *. / Le plafond est *.','Ils volent *. / Le niveau est *.','Il chante *. / Le prix est *.','Elle parle bas → elle parle doucement'],
 ['le','dp','* chien aboie. / Je * regarde.','* film commence. / Tu * regardes.','* banc est libre. / Nous * déplaçons.','Le chien → ce chien'],
 ['la','dp','* porte est ouverte. / Je * ferme.','* lampe éclaire. / Il * répare.','* caméra est neuve. / Elle * teste.','La porte → cette porte'],
 ['les','dp','* joueurs arrivent. / Tu * connais.','* voisins discutent. / On * écoute.','* livres sont lourds. / Je * porte.','Les joueurs → ces joueurs'],
 ['en','rp','Elle voyage * train. / Elle * parle.','Il part * avion. / Il * revient.','Elle écrit * français. / Elle * apprend beaucoup.','En train → par le train'],
 ['bien','bn','Sam joue *. / Le * et le mal.','Elle explique *. / Il défend le * commun.','Il chante *. / Ce * est précieux.','Sam joue bien → Sam joue correctement']
];
export const camPairs=contrasts.flatMap(([word,classes,...tail],i)=>tail.slice(0,3).map((line,j)=>({
 id:'cam-'+i+'-'+j,word,classes:[...classes],lines:line.split(' / ').map(s=>s.replace('*',word)),test:tail[3]
})));
// A marked word can be accompanied by a full sentence. Each row has three
// examples of the common class followed by a single contrasting example.
const intruderRows=[
 ['v','n','manger','ranger','changer','danger'],
 ['n','v','souris|Une souris se cache.','tapis','radis','finis|Tu finis ton dessin.'],
 ['v','n','dormir','partir','sortir','avenir'],
 ['v','n','tourner','jouer','siffler','goûter|Le goûter est prêt.'],
 ['n','v','son|Le son est trop fort.','poisson','frisson','finissons|Nous finissons demain.'],
 ['n','v','robe','sable','table|La table est ronde.','parle|Maya parle doucement.'],
 ['d','n','mon|Mon vélo roule bien.','ton|Ton chien dort.','son|Son train arrive.','son|Le son est clair.'],
 ['d','v','la|La pluie cesse.','le|Le vent tombe.','les|Les feuillages bougent.','lis|Je lis un roman.'],
 ['d','p','ce|Ce film me plaît.','ces|Ces films me plaisent.','ses|Ses amis arrivent.','se|Il se prépare.'],
 ['d','p','leur|Leur équipe a gagné.','leurs|Leurs amis applaudissent.','nos|Nos amis applaudissent.','leur|On leur prête des vélos.'],
 ['p','d','le|Je le connais.','la|Je la vois.','les|Je les entends.','les|Les élèves chantent.'],
 ['p','d','lui|Je lui réponds.','leur|Je leur réponds.','vous|Je vous réponds.','leur|Leur message est bref.'],
 ['a','n','rapide','solide','timide','pyramide'],
 ['n','a','chaleur','douceur','peur','meilleur|Le résultat est meilleur.'],
 ['a','n','fragile','facile','tranquille','ville'],
 ['n','a','lecture','peinture','sculpture','mûre|La poire est mûre.'],
 ['a','v','calme|La mer est calme.','ferme|Sa réponse est ferme.','sombre|La salle est sombre.','ferme|Il ferme la porte.'],
 ['v','a','marche|Elle marche vite.','touches|Tu touches à tout.','penche|Il penche la tête.','blanche|La neige est blanche.'],
 ['a','b','fort|Ce joueur est fort.','dur|Le sol est dur.','juste|La réponse est juste.','fort|Elle parle fort.'],
 ['b','a','vite|Elle marche vite.','fort|Elle crie fort.','juste|Elle chante juste.','juste|La mesure est juste.'],
 ['b','n','doucement','lentement','rapidement','bâtiment'],
 ['n','b','moment','vêtement','sentiment','vraiment'],
 ['b','a','bien|Il chante bien.','mal|Il chante mal.','mieux|Il chante mieux.','meilleur|Le résultat est meilleur.'],
 ['r','b','avant|Ils partent avant midi.','après|Ils rentrent après minuit.','depuis|Ils jouent depuis lundi.','après|On en parlera après.'],
 ['b','r','devant|Eli marche devant.','derrière|Noah reste derrière.','autour|Zoé regarde autour.','devant|Le bus s’arrête devant la gare.'],
 ['r','p','en|Elle voyage en train.','de|Il revient de Lausanne.','à|Elle joue à Genève.','en|Il en revient.'],
 ['c','b','quand|Je partirai quand tu arriveras.','comme|Comme il pleut, je reste.','puisque|Puisque tu es là, viens.','quand|Quand reviendras-tu ?'],
 ['c','r','avant que|Sors avant que la pluie tombe.','après que|Je suis parti après que le train est arrivé.','pendant que|Je lis pendant que tu écris.','avant|Il part avant midi.'],
 ['p','c','que|Le film que tu regardes me plaît.','qui|L’élève qui parle a raison.','dont|Le film dont tu parles est ici.','que|Je sais que tu as raison.'],
 ['i','n','chut|Chut, le film commence.','zut|Zut, j’ai oublié mon billet.','bof|Bof, ce film m’a déçu.','chat|Le chat se cache.'],
 ['i','v','tiens|Tiens, voilà Zoé !','allez|Allez, on commence !','dis donc|Dis donc, il fait froid ici !','tiens|Je tiens le panier.'],
 ['i','a','bravo|Bravo, tu as réussi !','mince|Mince, la porte est fermée !','hélas|Hélas, il est parti !','mince|La couche est mince.']
];
export const oddities=intruderRows.map(([common,other,...values],i)=>({
 id:'intrus-v2-'+i,common,other,items:values.map((value,j)=>{
  const [word,line=word]=value.split('|');
  return {word,line,c:j===3?other:common};
 })
}));
const repairRows=[
 ['chien','chiens','petit','petits','aboie','aboient'],['oiseau','oiseaux','noir','noirs','chante','chantent'],
 ['joueur','joueurs','rapide','rapides','avance','avancent'],['élève','élèves','attentif','attentifs','écoute','écoutent'],
 ['spectateur','spectateurs','curieux','curieux','attend','attendent'],['musicien','musiciens','motivé','motivés','répète','répètent'],
 ['chat','chats','gris','gris','dort','dorment'],['cycliste','cyclistes','prudent','prudents','freine','freinent'],
 ['voyageur','voyageurs','pressé','pressés','marche','marchent'],['ami','amis','joyeux','joyeux','rit','rient'],
 ['nageur','nageurs','calme','calmes','plonge','plongent'],['skateur','skateurs','habile','habiles','saute','sautent'],
 ['garçon','garçons','discret','discrets','lit','lisent'],['coureur','coureurs','agile','agiles','court','courent'],
 ['acteur','acteurs','souriant','souriants','joue','jouent'],['technicien','techniciens','patient','patients','travaille','travaillent'],
 ['chien','chiens','nerveux','nerveux','grogne','grognent'],['cavalier','cavaliers','prudent','prudents','avance','avancent'],
 ['scientifique','scientifiques','concentré','concentrés','note','notent'],['chanteur','chanteurs','serein','sereins','respire','respirent']
];
export const repairs=repairRows.flatMap(([n,np,a,ap,v,vp],i)=>{
 const correct=['Les',np,ap,vp], alone=['Un',n,a,v];
 return [
  {bad:['Les',n,ap,vp],correct,focus:'n',rule:'Le déterminant « les » indique le pluriel du nom.'},
  {bad:ap===a?['Un',n,a,vp]:['Les',np,a,vp],correct:ap===a?alone:correct,focus:ap===a?'v':'a',rule:ap===a?'Le verbe s’accorde avec le sujet singulier.':'L’adjectif prend le nombre du nom qu’il précise.'},
  {bad:['Les',np,ap,v],correct,focus:'v',rule:'Le verbe s’accorde en nombre avec le sujet.'},
  {bad:alone,correct,focus:'d',transform:true,rule:'Au pluriel, adapte le déterminant, le nom, l’adjectif si nécessaire et le verbe.'}
 ].map((r,k)=>({...r,id:'repare-'+i+'-'+k}));
});
const gender=[
 ['Un joueur motivé avance.','Une joueuse motivée avance.'],
 ['Un chanteur patient répète.','Une chanteuse patiente répète.'],
 ['Un technicien appliqué répare la lampe.','Une technicienne appliquée répare la lampe.']
];
export const transformations=[
 ...gender.map(([before,after],i)=>({id:'genre-'+i,before,after,focus:'a',instruction:'Transforme au féminin.',rule:'Le déterminant, le nom et l’adjectif s’adaptent au féminin.'})),
 ...[['Maya observe le ciel.','Maya observait le ciel.'],['Nous jouons à la console.','Nous jouions à la console.'],['Il finit son projet.','Il finissait son projet.']].map(([before,after],i)=>({id:'temps-'+i,before,after,focus:'v',instruction:'Transforme à l’imparfait.',rule:'Le verbe change de forme pour exprimer le temps demandé.'}))
];

// Six kernels combined with nine compatible enrichments, each written in three contexts.
const kernels=[
 frames[0],frames[1],x=>[x.p,x.v,x.od,x.o],frames[7],x=>[x.det,x.n,x.v,x.od,x.o,tok('avec','r'),tok('soin','n')],
 x=>[x.p,x.v,tok('rapidement','b'),x.od,x.o]
];
const enrichments=[
 (t,x)=>t,
 (t,x)=>[...t,...x.place],
 t=>[...t,tok('sans','r'),tok('bruit','n')],
 t=>[...t,tok('avant de','r'),tok('rejoindre','v'),tok('son','d'),tok('jeune','a'),tok('collègue','n')],
 (t,x)=>[...t,tok('et','c'),x.p2,tok('continue','v')],
 t=>prepend(t,[tok('Aujourd’hui','b'),tok(',')]),
 t=>prepend(t,[tok('Ce','d'),tok('matin','n'),tok(',')]),
 t=>prepend(t,[tok('Après','r'),tok('le','d'),tok('cours','n'),tok(',')]),
 t=>prepend(t,[tok('Tiens','i'),tok('!')])
];
function prepend(tokens,head){
 return [...head,...(head.at(-1).text==='!'?tokens:[tok(tokens[0].text.toLowerCase(),tokens[0].c),...tokens.slice(1)])];
}
const labContexts=[0,2,6,7,8,9,11,12,14,15,16,17,18,20,21,22,23,24];
export const labs=kernels.flatMap((kernel,i)=>enrichments.flatMap((enrich,j)=>
 [0,1,2].map(k=>{
  const row=rows[labContexts[(i*3+j*5+k)%labContexts.length]], tokens=enrich(kernel(row),row);
  return {id:'labo-'+i+'-'+j+'-'+k,tokens,classes:tokens.map(t=>t.c).filter(Boolean),text:serialize(tokens)+'.',
   alternate:tokens.includes(row.v)?tokens.map(t=>t===row.v?row.v2:t):null};
 })
));

export const counts={
 phrases:sentences.length,classements:sorting.length,caméléons:camPairs.length,
 intrus:oddities.length,constructions:labs.length,réparations:repairs.length+transformations.length
};
