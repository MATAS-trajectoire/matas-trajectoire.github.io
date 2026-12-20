# Les maîtres des fractions

Une fraction, mille façons de la comprendre !

Les dix activités sont accessibles dans le portail Mathématiques. Les liens directs utilisent `?activite=oeil`, `peintre`, `cameleon`, `amplifier`, `irreductible`, `comparer`, `addition`, `multiplier`, `diviser` ou `vie`.

## Progression

Les niveaux 1–2 travaillent les parts égales, les collections, la droite graduée, les équivalences et les fractions au-delà de l’unité. Les niveaux 3–4 introduisent les transformations, la simplification, le PGDC, les comparaisons et le rangement. Le niveau 5 joint les écritures décimales et les pourcentages aux problèmes de quantité. Les niveaux 6–8 abordent les calculs, le PPMC, la division par une fraction, les priorités, les fractions négatives et les approximations. Les huit étapes constituent une progression S-Cool.

- [PER MSN 32](https://www.exid.ch/divers/ecole/per.pdf#page=8) · représentations des nombres, comparaison et mobilisation des écritures fractionnaire, décimale et en pourcentage.
- [PER MSN 33](https://portail.ciip.ch/per/learning-objectives/51/) · procédures de calcul, résolution de problèmes et modélisation de situations de proportionnalité.
- [Mode d’emploi des moyens d’enseignement Mathématiques 9–11](https://portail.ciip.ch/support/Mode_emploi%20Maths%20PER-MER%209_2024.pdf#page=5) · axe Nombres et opérations au cycle 3.

## Organisation du code

- `rationnels.mjs` calcule avec des couples d’entiers BigInt. Les fractions à dénominateur nul, divisions par zéro et inverses de zéro sont refusés. Les questions enregistrées utilisent des couples d’entiers bornés compatibles avec JSON.
- `generator.mjs` rassemble les types générés, les problèmes et le parcours. `engine.mjs` vérifie séparément la valeur et la forme requise et interprète les unités usuelles prévues.
- `figures.mjs` construit les surfaces, collections et graduations en SVG. `images/` contient les illustrations décoratives.
- `session.mjs` et `storage.mjs` adaptent la gestion des tentatives et des profils de la famille des accords. La clé locale est `scool:maitres-des-fractions:1`. Les sauvegardes JSON individuelles et collectives permettent le transfert manuel.
- `app.mjs`, `interface.mjs`, `memo.mjs`, `index.html` et `style.css` affichent l’application et les fiches.

La vérification accepte des fractions équivalentes lorsque la consigne le permet. Elle conserve le découpage exact pour l’amplification et les exercices de lecture correspondants. Un résultat irréductible s’écrit sous forme fractionnaire, y compris 0/1 ou un entier sur 1. Les décimales périodiques sont expliquées avec la période entre parenthèses et évaluées par arrondi explicite au centième. Les problèmes évaluent la stratégie par des choix de calcul et la réponse par une valeur et, si elle est saisie, une unité compatible. Les démarches rédigées librement demandent une relecture.

## Recette

- `node test.mjs` rejoue les cas de référence et vérifie 8 000 exercices issus d’une génération reproductible.
- `node browser.test.cjs` exécute des séries complètes avec Playwright et Chromium. Servir d’abord la racine du dépôt en HTTP, puis régler `TEST_URL` et `CHROMIUM` si nécessaire.
