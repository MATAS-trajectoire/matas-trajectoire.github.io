# Les maîtres des nombres

Sept activités dans la rubrique Mathématiques de S-Cool. Une série en entraînement libre propose un niveau et un nombre de questions. Le crible utilise une grille complète. Le parcours progressif fixe les compétences des quatorze étapes. Le Mode ultime enregistre une réponse par question et reporte la correction au bilan. Il évalue le crible sur la sélection finale des nombres premiers et demande une production libre pour la décomposition.

## Architecture

- `engine.mjs` calcule les critères, la primalité, les diviseurs, les facteurs et les étapes du crible. Il génère les questions et compare les produits en arithmétique entière avec BigInt.
- `app.mjs` gère les écrans, les tentatives, les bilans, le parcours et Ma revanche. Une question de décomposition à étapes est réussie en autonomie lorsque toutes ses étapes le sont. Le crible guidé est enregistré comme découverte.
- `storage.mjs` reprend le mécanisme de profils des Maîtres du temps. La clé locale est `scool:maitres-des-nombres:1`. Les fichiers JSON permettent de transférer un profil ou tous les profils.
- `index.html` et `style.css` affichent l’application. La feuille de style reprend les composants de base des Maîtres du temps. `univers.webp` contient une illustration pour chaque activité et `vignette.webp` habille le lien de la bibliothèque.

Dans un produit, les élèves peuvent utiliser ×, x ou *. Les exposants peuvent s’écrire en caractères surélevés ou avec ^. La vérification traite les entiers dans les plages du jeu. Les séries et les sauvegardes sont locales au navigateur.

## Vérifications

- `node test.mjs` vérifie les dix critères pour tous les nombres de 0 à 9 999, les diviseurs et les facteurs de 1 à 500, les cribles de 30, 50 et 100, le chiffre manquant, les questions générées et les sauvegardes.
- `browser.test.cjs` vérifie les cinq formats de divisibilité, le chasseur, les deux cribles, les trois façons de décomposer, la navigation, la limite des tentatives, Ma revanche, le Mode ultime, le parcours et les échanges de profils. Le navigateur simule des largeurs de 360, 390, 430, 768, 1 024 et 1 440 px.
- Pour lancer le test navigateur, servir le dépôt via HTTP et passer l’URL de l’activité au script avec Playwright installé. `CHROMIUM_BIN` permet de choisir le binaire local.

## Multiples, diviseurs, PPMC et PGDC

`commons.mjs` utilise le moteur de diviseurs et de facteurs existant. Le PGDC est calculé par l’algorithme d’Euclide et le PPMC à partir du PGDC. Les exercices acceptent les listes complètes dans n’importe quel ordre et les réponses numériques équivalentes. Les questions de comparaison peuvent enregistrer séparément une difficulté de PPMC et de PGDC.

Les trois cartes rejoignent les quatre activités. La série mixte s’ouvre depuis les deux activités de calcul, le Mode ultime ou la dernière étape du parcours. Les représentations alignent les multiples sur une même échelle et les préparations guidées restent dans de petites plages. Les problèmes concrets et les découvertes visuelles utilisent deux nombres. Les calculs autonomes et les approches par facteurs premiers peuvent en utiliser trois.

Le parcours continue à l’étape 8 pour un profil ayant validé l’étape 7. Il utilise toujours le seuil de 80 % de réussites autonomes pour les étapes évaluées. La clé de stockage, le format d’export et les données des quatre activités historiques restent compatibles.

`node commons.test.mjs` teste 22 500 paires, les neuf exemples de référence, les générateurs, les remédiations et les réponses ouvertes. `commons.browser.test.cjs` vérifie les sept cartes et la reprise à l’étape 8 avec un profil version 1, les modalités d’exercice, le verrouillage des tentatives, Ma revanche et le Mode ultime. Les six largeurs sont simulées dans Chromium. Les deux scripts de test historiques vérifient les quatre activités de départ et leurs échanges de profils.
