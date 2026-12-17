# Les maîtres du temps

Cette famille S-Cool propose neuf activités et un parcours progressif à partir de 86 verbes. Le corpus comprend les 54 entrées de référence et leurs 32 associés. La 9e compte 46 verbes, la 10e en compte 32 et la 11e en compte 8. Les quinze temps et formes sont communs aux trois années.

## Architecture

- `forms.mjs` contient les formes de référence groupées par verbe, temps, personne ou accord.
- `engine.mjs` construit les séries de chaque activité, élimine les propositions ambiguës et corrige les réponses.
- `storage.mjs` gère les profils et les sauvegardes JSON. La clé `scool:maitres-du-temps:1` est propre à cette famille.
- `app.mjs`, `index.html` et `style.css` partagent les écrans entre les activités. Les icônes SVG proviennent du module d’interface des Maîtres des mots. Le Mémo reprend la logique de paires du Vokabeltrainer et le stockage local suit le principe des profils du diagnostic allemand de 9e.
- `univers.webp` rassemble neuf illustrations originales. `vignette.webp` reprend le portail temporel dans la bibliothèque.
- Le fichier `index.html` à la racine ajoute la vignette sous Français, près des Maîtres des mots.

## Banque et choix pédagogiques

La banque contient 6 810 positions renseignées et 6 990 chaînes de réponse de référence, variantes incluses. Ce total exclut les accords féminins composés générés à partir des participes de la banque. Les formes de départ viennent de [conjugaison.app, données ouvertes CC0 du 5 août 2026](https://conjugaison.app/donnees). Lors de la préparation de cette version, le jeu Lefff a servi de second contrôle pour 3 612 positions simples comparables, avec 3 602 correspondances. Les dix écarts concernent le masculin pluriel de *dû* et les participes employés sans accord pour *agir*, *dormir* et *plaire*. Les deux séries de *s’asseoir* suivent les formes du [Larousse](https://www.larousse.fr/conjugaison/francais/asseoir/599).

Les temps composés sont assemblés avec les formes de l’auxiliaire et le participe du verbe. Les exercices précisent l’emploi intransitif de *sortir* et *descendre*, le contexte d’*apparaître* et l’accord attendu avec *être*. Les emplois transitifs de *sortir* et *descendre* et les emplois pronominaux avec complément d’objet suivent d’autres règles et restent hors des exercices actuels. Les scénarios de transformation et de réparation se limitent aux combinaisons pour lesquelles une phrase naturelle est disponible. Une sélection restreinte peut raccourcir ou rendre indisponible une série. L’aide-mémoire détaille les formes composées et les radicaux des modèles explicitement documentés.

Le bilan sépare la réussite au premier essai, la correction au deuxième essai et l’échec. Les sous-questions de la Carte d’identité sont corrigées individuellement et comptées ensemble au bilan. Les erreurs du Mémo sont des erreurs d’association. Le Mode ultime propose une production écrite avec correction au bilan. Les profils conservent la sélection, la série, les essais, les configurations et Ma revanche. Les sauvegardes sont locales. L’export et l’import permettent le transfert manuel.

## Vérification

Depuis ce dossier, `node test.mjs` contrôle la couverture de la banque, les formes irrégulières, les variantes, les accents, les accords, les sélections restrictives, la génération des neuf activités et la sauvegarde. Le contrôle automatisé et la comparaison lexicale complètent la vérification des cas sensibles. Il ne s’agit pas d’une validation manuelle de chaque forme composée.

Le test Chromium `browser.test.cjs` utilise Playwright. Avec le dépôt servi en HTTP, lancer `node browser.test.cjs http://localhost:8000/francais/maitres-du-temps/`. Les parcours testés comprennent les neuf activités, le Mémo visible et retourné, les trois résultats possibles, la reprise après rechargement, le Mode ultime, Ma revanche, les profils, les exports et imports et l’absence de débordement à six largeurs. Les dimensions mobiles sont simulées dans Chromium.
