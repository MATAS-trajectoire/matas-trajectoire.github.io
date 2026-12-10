# Club mystère V2 · validation et réutilisation

## Ce qui a changé

La V2 suit un élève ou un duo pendant cinq étapes. Les deux dialogues de l’accueil fournissent les indices nécessaires au choix du club. Le Mode ultime garde le même fil narratif, affiche une confirmation neutre et diffère toute correction jusqu’au bilan. Ma revanche reprend uniquement des difficultés diagnostiquées. Une réussite accompagnée ne retire aucune difficulté du dossier.

Le prototype possède son propre point d’entrée, ses modules, sa feuille de style et sa clé de stockage. Le diff Git de la refonte ne touche ni la page officielle, ni l’index, ni les fichiers partagés. Les 19 WebP existants sont repris à l’identique. Le bilan utilise un nouveau carnet de détective en WebP.

## Tableau de validation

| Cahier | Éléments livrés | Vérification |
| --- | --- | --- |
| 1–5 · Périmètre, identité et accueil | Entrée V2 isolée, devise exacte, panorama, trois accès, description de la revanche indisponible | Diff Git, accueil dans Chrome et contrôle du DOM |
| 6 · Présent simple | Portrait, phrase française au présent, QCM et explications distinctes | Parcours Chrome et cas unitaires |
| 7–8 · Dialogue | Prénoms et portraits, tuiles avec ponctuation, saisie libre à l’étape 3, aides distinctes, réponse de l’accueil neutre | Parcours Chrome et tests de correction |
| 9–10 · Choix et conclusion | Cartes ordonnées au hasard, indices sans nom du club cible, conclusion contextualisée | Parcours Chrome et invariant sur les 12 variantes |
| 11 · Réussite | Carnet illustré, personnage, club, compétences travaillées et compteur de tentatives corrigées | Parcours Chrome |
| 12 · Revanche | Difficultés ciblées, explication, entraînement, vérification autonome et persistance | Génération vérifiée pour 288 combinaisons et parcours simulé avec échec puis réussite |
| 13–14 · Mode ultime | Cinq étapes, indices même après une erreur, club réellement choisi, bilan sur cinq et cartes de correction | Chrome à six largeurs pour le parcours réussi. DOM simulé pour le score 3/5, un mauvais club et une réponse hors sujet |
| 15–16 · Correction et variantes | Pronoms cohérents, variantes lexicales explicites, accords, ordre, forme et distinction grammaticale / lexicale | Cas demandés, coquilles, négation, 12 personnages et 6 duos en Node |
| 17 · Données locales | Rotation, difficultés en cours et résolues, compteurs | Lecture et écriture après recréation de l’état en test. Fermeture réelle du navigateur non testée |
| 18 · Commandes | Validation unique, continuer après réponse enregistrée, avertissement d’abandon | Chrome et DOM simulé. Avertissement natif de fermeture contrôlé par lecture du code |
| 19 · Réutilisation | Contenu, règles, remédiation, stockage, présentation et bilan organisés en modules | Relecture et tests d’import |
| 20–21 · Tests et livraison | Tests reproductibles, contrôle Git, dépôt et URL V2 | Voir ci-dessous |

## Tests exécutés

- `node test.mjs` vérifie le moteur de correction, les 12 variantes, la rotation sans répétition, 288 combinaisons d’exercices de revanche et la persistance par aller-retour dans un stockage simulé.
- `node ui.test.mjs` exécute l’enquête, un choix erroné suivi d’une correction, une revanche avec échec puis reprise autonome, le Mode ultime à 5/5 et 3/5 et le refus puis la confirmation d’abandon. Les événements du DOM sont simulés.
- `validation.html` a fait passer l’enquête et le Mode ultime de l’accueil au bilan dans Chrome à **360, 390, 430, 768, 1024 et 1440 px**. Le test mesure le débordement à chaque étape, charge les images et vérifie la confirmation neutre. Il utilise un stockage de session distinct.
- Pillow a décodé les 20 WebP et Git a confirmé que le diff se limite à la V2. Les images totalisent environ 553 Kio.

## Décisions pédagogiques et limites

- Le score de l’ultime évalue séparément le choix du club et la formulation demandée. Après un mauvais choix, l’étape 5 porte sur le club effectivement choisi. Une phrase correcte ne répare pas le point perdu à l’étape 4.
- Une réponse comme *They like to play music* peut être correcte en anglais. Le retour indique que l’élève doit aussi montrer la structure en *-ing*. Cette réponse n’ajoute pas de difficulté au dossier de revanche.
- Le moteur reconnaît un ensemble explicite de formulations, de synonymes et de coquilles courantes. Pour une paraphrase imprévue ou une réponse incomplète, il invite à préciser la réponse. Une difficulté entrerait dans le dossier uniquement si un diagnostic précis est possible. La reconnaissance de toutes les formulations équivalentes dépasse la couverture actuelle.
- Ma revanche propose une vérification sans aide. Pour la compréhension des indices, cette vérification reste un choix de club, puisque c’est la compétence évaluée.
- Les compteurs et difficultés persistent. Une enquête en cours est réinitialisée après abandon ou rechargement. Le clavier tactile natif, la fermeture réelle du navigateur et un audit complet par lecteur d’écran restent à vérifier sur appareils physiques.
- L’ordre des clubs est tiré une fois par affichage. Les portraits et illustrations de clubs sont décoratifs, avec le nom rendu en texte.

## Réutiliser l’architecture

1. Créer un point d’entrée V2 pour la mission et attribuer une clé unique dans `state.mjs`.
2. Décrire les personnages, les activités, les dialogues et les modèles de réponse dans `content.mjs`. Les modèles servent à la correction, aux bilans et aux tests.
3. Adapter `check.mjs` pour rendre un verdict, un code de difficulté précis si identifiable, et une explication. Garder les règles proches des tests.
4. Fournir dans `review.mjs` un exemple, un entraînement et une vérification pour chaque code de difficulté.
5. Réutiliser les composants de `app.mjs` et les styles CSS. Les étapes et écrans restent configurés pour cette mission. Extraire leurs variantes lorsqu’une seconde mission définit les besoins communs.
6. Exécuter les deux scripts Node dans ce dossier. Servir ensuite les fichiers par HTTP et ouvrir la page de validation pour les tests de mise en page.
