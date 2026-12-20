# Les maîtres des accords

Six activités de français pour le cycle 3. Ouvrir la rubrique avec `index.html`. Les liens directs utilisent `?activite=domino`, `metamorphe`, `reparateur`, `chaines`, `piege` ou `grande`.

## Corpus et correction

- `lexique.mjs` rassemble les formes lexicales contrôlées, y compris les noms épicènes et les noms à genre fixe.
- `phrases.mjs` donne les contextes originaux, les verbes attestés dans chaque phrase et les pièges annotés.
- `corpus.mjs` produit les transformations dirigées et représente les liens entre donneurs et receveurs. Deux transformations textuellement identiques ont une seule entrée.
- `engine.mjs` construit les séries et compare les formes contrôlées. Les majuscules, les espaces, les apostrophes droites ou typographiques et la ponctuation sont neutralisés pour les réécritures. Si la longueur des réponses ne permet pas une comparaison mot par mot, le moteur ne diagnostique pas un accord précis.
- `session.mjs` conserve le brouillon, les sélections, les tentatives et le résultat par tâche. Le parcours valide un niveau à 80 % de réussites autonomes. Ma revanche utilise deux exercices guidés et deux vérifications sans aide distinctes.
- `storage.mjs` adapte les sauvegardes des Maîtres de la phrase sous la clé propre `scool:maitres-des-accords:1`. La sauvegarde est locale. Le transfert entre ordinateurs passe par export et import JSON.

Les exercices à plusieurs étapes séparent le repérage et la production. En Mode ultime, le Réparateur évalue le repérage sans montrer la localisation des erreurs entre deux écrans. Les fiches d’aide restent inaccessibles pendant une série ultime interrompue.

## Référence

[Plan d’études romand, Français, L1 36](https://bdper.plandetudes.ch/uploads/per_pdf/Langues/Francais/PER_print_L1_36.pdf), notamment accords dans le groupe nominal, accord sujet-verbe et accord du participe passé. Le corpus avancé distingue le participe adjectival, les emplois simples avec être et l’accord avec avoir selon la position du CVD. Les exceptions et verbes pronominaux complexes restent hors du corpus des participes.

## Vérification

`node test.mjs` vérifie les phrases de référence, les liens, les formes attendues, les tentatives et les sauvegardes. Servir le dépôt en HTTP et exécuter `node browser.test.cjs` avec Playwright et Chromium. Régler les variables `TEST_URL` et `CHROMIUM` au besoin.

La correction porte sur des productions contraintes. Les réponses synonymiques ou reformulations libres qui s’écartent de la transformation attendue demandent un regard enseignant.
