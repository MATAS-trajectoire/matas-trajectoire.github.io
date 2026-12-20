# Le maître des livrets

**Multiplie tes connaissances !**

Une seule application est accessible depuis tous les degrés de la rubrique Mathématiques. Les huit liens directs utilisent le paramètre `activite` avec `duel`, `calcul`, `detecteur`, `diviseur`, `famille`, `memory`, `multiples` ou `batisseur`.

## Règles de génération et de correction

Les deux facteurs sont des entiers de 1 à 12. Les divisions sont dérivées de produits connus, ce qui impose un quotient entier de 1 à 12 et un diviseur non nul. Les séries répartissent les questions par livret et alternent l’ordre des facteurs. Les distracteurs du Duel proviennent notamment des produits voisins, de l’addition des facteurs ou d’une inversion de chiffres. Le Bâtisseur identifie les paires sans tenir compte de l’ordre et ne demande jamais plus de paires distinctes qu’il n’en existe. Un carré produit deux calculs distincts dans La famille des quatre.

Deux tentatives sont possibles en entraînement, avec conservation des champs corrects. Le diagnostic est constitué de 30 questions écrites. Il propose un point d’entrée modifiable. Le parcours demande 80 % de réussites autonomes écrites. Le Mode ultime et le diagnostic corrigent à la fin. Le tableau et les astuces sont indisponibles pendant une évaluation interrompue.

Le Memory garantit une seule paire par valeur et distingue les deux côtés des cartes. Les divisions proposées conservent le diviseur et le quotient entre 1 et 12. Une association manquée ne crée pas de difficulté mathématique. Le défi chrono mesure uniquement le temps actif d’une série volontaire et compare des séries aux mêmes réglages.

## Consolidation et maîtrise

La carte conserve les calculs par ordre de présentation et distingue divisions, produits et formes à trou. La reconnaissance compte dans les statistiques, tandis que la maîtrise durable repose sur la production écrite. Les réponses à une famille dont les nombres sont affichés sont comptées séparément et restent hors des preuves de maîtrise.

La règle est définie dans `progression.mjs`. Par défaut, elle demande quatre réussites écrites autonomes dans des séries distinctes, séparées d’au moins trois minutes, au moins une réussite vingt-quatre heures après la première et au moins 80 % sur les huit dernières présentations indépendantes disponibles. Les réactivations sont proposées selon des intervalles de 1, 3, 7 et 14 jours. Une échéance ne supprime pas les acquis. Une nouvelle erreur entraîne une reprise de la consolidation. L’entraînement du jour vise douze calculs, dont six prioritaires, quatre en acquisition et deux autres, avec redistribution automatique selon le profil.

Ma revanche relie Je comprends, Je m’entraîne et Je vérifie. Une difficulté reste active jusqu’à deux réussites autonomes écrites espacées dans deux séries distinctes, sur le même calcul. Les répétitions au sein d’une série permettent de s’exercer et ne comptent qu’une fois au plus comme preuve de maîtrise.

## Fichiers

- `maths.mjs` donne les familles, stratégies et corrections.
- `generator.mjs` construit les séries, diagnostics et jeux de Memory.
- `progression.mjs` gère les tentatives, les journaux, les échéances et la remédiation.
- `storage.mjs` conserve les profils et valide les exports JSON versionnés sous `scool:maitre-des-livrets:1`.
- `app.mjs`, `index.html`, `style.css` et `images/` composent l’interface et ses illustrations.

Les sauvegardes sont locales. L’export et l’import permettent de changer d’ordinateur. Les conflits d’identifiant ou de nom sont importés comme copies.

## Tests et périmètre

`node test.mjs` vérifie exhaustivement les 144 produits ordonnés et les 1 152 écritures calculées, puis 6 400 questions générées et 64 configurations de Memory. Pour la recette Chromium, servir la racine du dépôt en HTTP puis lancer `node browser.test.cjs` avec Playwright et Chromium. Les variables `TEST_URL` et `CHROMIUM` permettent d’ajuster l’environnement.

Le diagnostic est fixe et le tableau à compléter est un outil de découverte de la session de navigation. La carte de maîtrise et l’entraînement espacé utilisent les résultats des séries évaluées. Le chrono ne donne lieu à aucun classement et n’entre pas dans les critères de maîtrise.
