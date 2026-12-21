# Le Grand Atlas des mathématiques · Mission 1

Pilote indépendant pour les élèves du cycle 3 en Suisse romande. Cinq fiches : nombres relatifs, addition de fractions, distributivité, proportionnalité et Pythagore. Les autres entrées de l’inventaire préparent la suite.

## Architecture

- `catalog.mjs` et `search.mjs` : 39 notions inventoriées, familles, prérequis, associations, activité S-Cool liée, recherche limitée aux fiches disponibles.
- `lessons.mjs` : contenus originaux, trois niveaux de lecture et huit rubriques. Une fiche se partage avec `#notion/fractions` ou, par exemple, `#notion/fractions/manipuler`.
- `ui.mjs` et `visuals.mjs` : curseurs natifs, droite, bandes, regroupements, graphique, tableau, figure et carrés extérieurs. Les dessins mathématiques sont générés en SVG.
- `maths.mjs` et `exercises.mjs` : validation exacte des rationnels, développement affine contrôlé, racines, arrondis et 25 types d’exercices. Les expressions saisies restent des données.
- `session.mjs` et `storage.mjs` : séries, limites de tentatives, interprétation de certaines difficultés, reprise et transfert de profils.
- `app.mjs`, `index.html`, `style.css`, `atlas.webp` : application, navigation, interface et illustration.
- `observation.html` : grille commune pour le premier test en classe.
- `test.mjs` et `browser.test.cjs` : tests du moteur et recette Chromium.

Le tableau de pilotage permet les observations locales et l’export CSV. Les seules fiches accessibles sont les cinq pilotes. L’entrée de la bibliothèque générale pointe vers le dossier. « Les maîtres des fractions » est lié depuis la fiche correspondante ; « Le maître des livrets » sert au prérequis de multiplication de la distributivité.

## Références

- CIIP, *Aide-mémoire Mathématiques 9-10-11*, édition 2024, exemplaire fourni. Consultation du sommaire, de l’index et des notions pilotes. Le texte pédagogique, les manipulations et les exercices de l’Atlas ont été créés pour S-Cool.
- [Plan d’études romand, objectif MSN 33](https://portail.ciip.ch/per/learning-objectives/51), propriétés des opérations et résolution de problèmes. L’inventaire n’attribue pas de degré à chaque notion.
- L’Atlas est une ressource indépendante.

## Décisions et limites

La banque propose des exercices générés à partir de cas contrôlés. La saisie littérale accepte pour cette version les formes développées affines à coefficients entiers et l’ordre inversé des deux termes. La recherche utilise des mots et termes normalisés. La remédiation distingue notamment l’addition des dénominateurs ; pour les autres erreurs, elle s’appuie sur la compétence évaluée sans attribuer une intention à l’élève. Le suivi est local ; un import en doublon crée une copie. La consolidation correspond à quatre productions autonomes distinctes observées en vérification, sans difficulté en attente.

## Tests

- `node mathematiques/grand-atlas/test.mjs` : 5 000 cas générés, unicité des solutions proposées, cas de référence, équivalences, formes développées, carrés extérieurs, recherche, tentatives et transfert local.
- Servir la racine avec `python -m http.server 8701` puis exécuter `node mathematiques/grand-atlas/browser.test.cjs` avec Playwright et Chromium. `CHROMIUM` et `TEST_URL` sont configurables.
- La validation en classe reste à mener. Utiliser la [grille d’observation](observation.html) avant toute extension du pilote.
