# Les maîtres de la phrase

Famille S-Cool de six activités sur les fonctions grammaticales. La bibliothèque de S-Cool ouvre `index.html`. Les liens directs utilisent le paramètre `activite` accompagné de l’identifiant `detective`, `tri`, `cameleon`, `laboratoire`, `batisseur` ou `analyseur`.

## Structure

- `corpus.mjs` contient les phrases originales, annotées par groupes avec des identifiants stables, des positions de mots et des liens d’emboîtement. Le code `v` permet de repérer le verbe et ne représente pas une fonction grammaticale. Un complément du nom entre crochets appartient au groupe qui le contient.
- `transformations.mjs` définit les manipulations permises pour des phrases contrôlées et leurs résultats.
- `engine.mjs` définit les tâches et vérifie les réponses. Les tâches ouvertes du Bâtisseur prévoient une relecture guidée et sont hors score automatique.
- `session.mjs` gère les tentatives, l’aide, le suivi et le seuil de 80 % dans le parcours.
- `storage.mjs` isole les profils, les exports individuels et collectifs et la reprise sous la clé `scool:maitres-de-la-phrase:1`.
- `app.mjs`, `index.html`, `style.css` et `images/` définissent l’interface et ses illustrations.

Les sauvegardes sont locales. Utiliser l’export puis l’import entre les deux ordinateurs. Si un profil homonyme ou de même identifiant a divergé, l’import garde une copie séparée afin de conserver les deux historiques.

## Références

- [Plan d’études romand, cycle 3, L1 36](https://bdper.plandetudes.ch/uploads/per_pdf/Langues/Francais/PER_print_L1_36.pdf)
- [Portail CIIP, domaines du PER](https://portail.ciip.ch/per/)

Les manipulations se complètent. Une suppression ou une préposition ne suffit pas à décider de la fonction. Les annotations actuelles représentent des groupes contigus dont certains sont imbriqués. Les constructions discontinues ne font pas encore partie des tâches. Les productions contraintes utilisent des formes contrôlées. La correction tolère la casse, les espaces et la ponctuation finale. Une production libre est à relire avec l’enseignant.

## Vérification

Exécuter `node test.mjs` pour vérifier le corpus, les réponses, les tentatives, les modes et les sauvegardes. Pour la recette fonctionnelle, servir le portail localement et lancer `node browser.test.cjs` avec Playwright et Chromium. Régler `TEST_URL` et `CHROMIUM` si nécessaire.
