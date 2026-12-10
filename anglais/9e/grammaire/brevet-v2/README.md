# Le brevet disparu V2 · The Missing Patent

Cette Mystery Mission de 9e repose sur quatre enquêtes et douze témoins. Les verbes *see, get, have, give, take, do* et *put down* ont été choisis à partir de l’Active wordlist d’*English in Mind 9e*, unité 7, pages imprimées 70–71. Pour l’intrigue, quelques mots s’ajoutent à la liste, comme *folder*, *bell* et *cupboard*. *Find → found*, déjà utilisé dans le prototype, sert à lancer le premier dossier.

## Chronologies et résolution

| Enquête | Départ | Intermédiaire et piste écartée | Dernier témoin et indice | Résolution |
| --- | --- | --- | --- | --- |
| Lampe sans pile | Leo trouve la chemise bleue au laboratoire | Maya la transmet à Sam. La salle informatique est écartée | Sam décrit une armoire sous les outils | Atelier. Il voulait protéger les plans de l’eau |
| Horloge solaire | Nora voit l’enveloppe jaune dans la salle informatique | Tom la transmet à Lina. La réserve est écartée | Lina décrit une petite cloche sur un bureau | Accueil. Elle pensait que quelqu’un avait oublié l’enveloppe |
| Planeur miniature | Eli reçoit l’enveloppe rouge dans l’atelier | Ava la transmet à Alex. Le laboratoire est écarté | Alex indique quatre heures et la table sous l’avion suspendu | Salle d’exposition. Il pensait que l’enveloppe appartenait au stand |
| Chauffage de poche | Zoé a la boîte verte à l’accueil | Noah la transmet à Mila. La salle d’exposition est écartée | Mila décrit une étagère avec les boîtes de réserve | Réserve. Elle voulait éviter que la boîte tombe d’un bureau encombré |

Au Mode ultime, le rapport porte sur le lieu sélectionné par l’élève. Le point de rédaction évalue la langue et le point de déduction évalue le choix du lieu. La conclusion explique ce qui s’est réellement passé.

## Fichiers

- `../brevet-disparu-v2.html` est le point d’entrée.
- `scenarios.mjs` contient les témoins, lieux, dialogues, indices et consignes.
- `check.mjs` évalue les réponses et renvoie un diagnostic ciblé lorsque la formulation le permet.
- `review.mjs` construit la revanche à partir des difficultés enregistrées.
- `clues.mjs` fournit le composant réutilisable **Mes indices**.
- `app.mjs` fait avancer l’enquête et utilise la clé locale `scool:brevet-v2:1`.
- `style.css` complète la feuille du Club mystère V2. Les portraits et les utilitaires de rotation sont réutilisés en lecture seule.
- `images/` contient le panorama, six lieux, quatre objets, une planche d’objets et l’illustration de réussite, en WebP.
- `test.mjs` et `validation.html` fournissent les tests reproductibles.

Pour réutiliser **Mes indices**, créer une instance de `cluePanel` par enquête, placer son bouton et son dialogue dans chaque écran, puis appeler `add(text)` après validation. Le composant accepte un libellé, un message vide et une langue. Le moteur de chaque mission détermine le contenu autorisé à chaque étape.

## Validation

`node test.mjs` vérifie les quatre variantes, les douze témoins, les vingt-quatre étapes, les liens entre les dialogues et le lieu attendu, les contractions, les synonymes explicitement couverts, et les exercices de revanche. Les treize WebP ont été décodés localement et totalisent environ 723 Kio.

`validation.html` exécute l’enquête et le Mode ultime de bout en bout à 360, 390, 430, 768, 1024 et 1440 px. Il couvre le chargement des images, le débordement, la consultation des indices, la conservation du texte, les scores et la revanche sur trois difficultés à 390 px. Le test isole son stockage dans la session. Les tests ne changent pas les données de l’activité officielle.

## Limites

Le correcteur reconnaît des structures et équivalences explicites. Si une paraphrase sort de cette couverture, le retour invite à vérifier le sens et ne mémorise aucune difficulté sans diagnostic fiable. Le bilan et les difficultés persistent localement. Une partie quittée reprend depuis l’accueil. Les essais tactiles physiques et l’audit exhaustif au lecteur d’écran restent à faire.
