# Les maîtres des mesures · Mission 1

Application autonome de la bibliothèque S-Cool. Trois familles sont disponibles : longueurs, masses et capacités. Le tableau de masses comprend la tonne et le quintal, positionnés d’après leurs exposants.

## Activités et contenus

1. Le tableau magique, avec placement automatique en découverte et saisie dans les cases en entraînement.
2. Le maître de la virgule, avec déplacement au clavier ou via les commandes et zéros de positionnement.
3. Le convertisseur, avec cinq niveaux.
4. L’unité disparue, en QCM ou en saisie.
5. Le comparateur, avec symboles, équivalences, plus grande mesure et classement.
6. La bonne unité, entre estimation et choix d’un symbole.
7. Le réparateur de mesures, avec résultats, unités, opérations et conversions déjà correctes.
8. Les mesures dans la vraie vie, avec conversions, additions, différences et partages.

Les banques contiennent **60 situations d’estimation et 60 problèmes** rédigés séparément. Le réparateur génère des questions contextualisées par famille, unités et type d’erreur. Sa banque provient d’un générateur, sans décompte de cas rédigés indépendamment. Les parcours comportent sept étapes, avec un seuil de 80 % de réussites au premier essai. Le diagnostic compte 24 questions et le Mode ultime diffère les corrections.

## Architecture et liens

- `conversion.mjs` : référentiel d’unités et puissances de dix, représentation par chiffres et rang de la virgule, comparaisons exactes par entiers. Les écarts d’exposants peuvent dépasser un rang. Aucun chapitre d’aires ou de volumes ne fait partie du pilote.
- `table.mjs` : tableau de position, saisie des cases et commande de la virgule. La même découverte est utilisée par l’application et l’Atlas. Le tableau peut défiler à l’intérieur de sa zone lorsqu’il dépasse la largeur d’écran.
- `content.mjs`, `banks.mjs`, `exercises.mjs` : explications, banques et générateurs.
- `state.mjs` : sauvegardes versionnées propres aux Maîtres des mesures, reprise des brouillons, export et import. Un doublon est importé comme une copie. Le suivi des difficultés reste lié à la compétence observée.
- `app.mjs`, `index.html`, `style.css`, `mesures.webp` : interface et illustration commune.
- `test.mjs` et `browser.test.cjs` : recette.
- L’Atlas a trois fiches accessibles par `#notion/convertir-longueur`, `#notion/convertir-masse` et `#notion/convertir-capacite`. Elles réutilisent le moteur exact et le tableau. L’intégration touche le catalogue, les contenus, la recherche, les illustrations, les exercices et la liste de notions admises dans les sauvegardes. L’entrée générale de la bibliothèque est ajoutée dans le fichier `index.html` à la racine.

## Tests et limites

- `node mathematiques/maitres-des-mesures/test.mjs` : 16 980 comparaisons directes et composées, tests de retour à l’unité initiale, tableau exact, 3 840 questions générées, profils, diagnostic et validation de l’Atlas.
- `node mathematiques/grand-atlas/test.mjs` : 5 000 cas préexistants et intégrité du catalogue désormais composé de 42 notions, dont huit fiches accessibles.
- Servir le dépôt avec `python -m http.server 8706` et lancer `node mathematiques/maitres-des-mesures/browser.test.cjs` avec Playwright et Chromium. `CHROMIUM` et `TEST_URL` sont configurables. La recette couvre les huit activités, un détour par l’Atlas, la reprise, Ma revanche, le Mode ultime, le diagnostic, l’import-export et cinq largeurs de 360 à 1 440 px.
- Les trois fiches de conversion sont prêtes pour une observation en classe. Le transfert entre les deux ordinateurs du MATAS reste à essayer sur place. Les illustrations mathématiques sont dessinées en SVG. L’illustration décorative est commune et les activités se distinguent par leurs commandes. Le réparateur propose des analyses renouvelées de conversions ; la correction d’une case spécifique d’un tableau erroné n’est pas un format séparé.
