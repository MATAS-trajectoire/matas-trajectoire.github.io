# Les maîtres des nombres

Quatre activités dans la rubrique Mathématiques de S-Cool. Une série en entraînement libre propose un niveau et un nombre de questions. Le crible utilise une grille complète. Le parcours progressif fixe les compétences des sept étapes. Le Mode ultime enregistre une réponse par question et reporte la correction au bilan. Il évalue le crible sur la sélection finale des nombres premiers et demande une production libre pour la décomposition.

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
