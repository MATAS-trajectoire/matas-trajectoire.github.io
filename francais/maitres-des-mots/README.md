# Les maîtres des mots · aperçu S-Cool

La rubrique d’aperçu comporte six activités, six niveaux indépendants de l’année scolaire, une sélection des classes, un aide-mémoire, un diagnostic facultatif, un tableau de progression, Ma revanche et deux accès au Mode ultime. La publication est autonome. Le lien officiel de la bibliothèque attend la validation de Fred.

## Références

- [Plan d’études romand, L1 36, cycle 3](https://bdper.plandetudes.ch/uploads/per_pdf/Langues/Francais/PER_print_L1_36.pdf), fonctionnement de la langue et distinction des classes, des fonctions et des accords.
- [L’atelier du langage, CIIP](https://ancien.ciip.ch/Moyens-denseignement/-Francais/Latelier-du-langage), adaptation culturelle et terminologique romande.
- [Descriptif vaudois de l’examen d’admission 10VP](https://www.vd.ch/fileadmin/user_upload/organisation/dfj/dgeo/fichiers_pdf/exadmi/Descriptif_examens_admission_10VP.pdf), classes, fonctions et référence à L’atelier du langage 9e.
- [Mise en correspondance des ressources du cycle 3](https://www.faechernet.bkd.be.ch/content/dam/faechernet_bkd/dokumente-bilder/fr/comeo/langues/francais/cycle-3/13.08-PPER-Fr-C3-36.pdf), catégories du PER et distinctions entre conjonctions.

La famille **Conjonction** réunit la coordination et la subordination. L’aide-mémoire montre les deux usages. Les niveaux de jeu correspondent à un ordre de travail configurable. Les exercices utilisent des phrases originales.

## Banque réellement disponible

| Banque | Nombre | Unité comptée |
| --- | ---: | --- |
| Chasseur | 258 | Phrases annotées. 250 phrases issues de 25 ensembles de mots compatibles et de 10 cadres relus, plus 8 phrases particulières |
| Tri | 1 731 | Occurrences annotées dans ces phrases, dont de nombreuses répétitions de mots dans d’autres contextes |
| Caméléon | 60 | Paires contextualisées autour de 20 mots pivots |
| Intrus | 63 | Séries de quatre cartes tirées de listes vérifiées. Trois classes identiques par série et une occurrence distincte |
| Laboratoire | 162 | Modèles fondés sur 54 suites de classes distinctes, chacune illustrée par trois contextes |
| Réparateur | 86 | 80 phrases d’accord ou de mise au pluriel et 6 transformations de genre ou de temps |

Une unité peut réunir plusieurs mots pour une locution. Les formes fusionnées `du`, `au` et `aux` qui figurent dans les exemples particuliers sont annotées comme fusion et rendues neutres dans la sélection. Les apostrophes, traits d’union, auxiliaires et participes sont conservés dans les données.

## Architecture et fichiers

- `index.html` accueille la rubrique. Le paramètre `activite` ouvre la configuration de chacune des six activités.
- `bank.mjs` contient les classes, les manipulations, les paliers et les banques.
- `engine.mjs` produit les sessions et évalue les réponses structurées.
- `progress.mjs` conserve les réponses, les réussites autonomes sur des exemples distincts, le profil et les difficultés. La clé locale est `scool:maitres-des-mots:1`.
- `review.mjs` propose trois étapes adaptées à la catégorie de difficulté.
- `app.mjs` compose les écrans, les activités et les bilans.
- `style.css` complète en lecture seule le thème du Club mystère V2.
- `images/` contient six illustrations WebP.
- `test.mjs` et `validation.html` fournissent les essais reproductibles.

## Validation et limites

`node test.mjs` contrôle les volumes et les identifiants, les annotations structurées, l’intrus unique, les réponses du réparateur, les variantes du laboratoire, les 36 combinaisons activité/niveau, les 9 ultimes ciblés, le diagnostic à 18 questions et le stockage simulé.

`validation.html` joue une activité complète à chacune des largeurs 360, 390, 430, 768, 1024 et 1440 px. Elle vérifie également le rechargement, un parcours de revanche, le diagnostic et l’ultime. Elle utilise son propre stockage de session.

Le tableau de progression attend au moins quatre réussites autonomes sur des exemples distincts et un taux de réussite suffisant avant d’afficher « Bien maîtrisé dans les exercices réalisés ». Le diagnostic se limite à un profil indicatif sur deux observations par classe. Le laboratoire accepte les alternatives prévues dans ses exercices structurés. La rédaction libre donne lieu à une autocorrection guidée et reste hors score.

La banque utilise volontairement des cadres contrôlés et certaines structures reviennent avec d’autres personnages ou thèmes. La diversité lexicale, le nombre de mots caméléons distincts et la proportion de réparations complexes peuvent être étoffés après les premiers essais en classe. Les essais tactiles sur appareils physiques et un audit au lecteur d’écran restent à faire.

## Révision après les essais Android

- Le Chasseur conserve la phrase entière. Les sélections restent modifiables après une erreur et le changement de sélection efface les anciennes marques. La bordure garde la même largeur. Une validation répétée à l’identique ne crée pas une seconde tentative.
- L’ancienne version laissait ses marques d’erreur sur une tuile désélectionnée et changeait la largeur de bordure au toucher. Le code ne montrait pas de verrouillage volontaire après une erreur. Le blocage exact sur Android n’a pas été isolé. Le scénario reproductible Chrome utilise la phrase « La danseuse répète un pas ici. » et vérifie deux erreurs différentes, la désélection, la resélection, la validation répétée et la réussite.
- Les réponses uniques sont traitées au clic. Les sélections multiples, l’assemblage et la rédaction conservent Valider. Le diagnostic et le Mode ultime affichent une confirmation neutre jusqu’au bilan.
- Le Caméléon présente une seule phrase à la fois et une manipulation distincte au niveau avancé. Les 60 manipulations sont liées à la phrase affichée. Les deux identités sont rapprochées après la question en entraînement.
- Les 258 phrases ont été revues à partir de leurs lignes annotées et de leurs cadres. Les freins du cycliste, les reprises pronominales, les repères de lieu et certaines constructions temporelles ont été retouchés. Cette revue a porté sur les données et les cadres de génération, avec des vérifications automatisées des phrases obtenues.
- Une construction ratée reste une difficulté de construction si aucune classe précise ne peut être mise en cause. Le suivi de maîtrise est alimenté par les tâches d’identification des classes. Ma revanche montre les deux classes lorsqu’une confusion a été identifiée.
- L’accueil, la préparation et le bilan utilisent des cartes régulières. Le bandeau de victoire possède une nouvelle illustration WebP. Le bilan distingue les difficultés de la session des difficultés antérieures. La boîte de confirmation **Quitter l’activité** conserve les tentatives déjà enregistrées et n’ajoute aucun résultat aux questions laissées en cours.

Fichiers de cette révision : `app.mjs`, `bank.mjs`, `engine.mjs`, `index.html`, `progress.mjs`, `review.mjs`, `style.css`, `test.mjs`, `validation.html`, `README.md`, et les ajouts `manipulations.mjs`, `stages.mjs`, `ui.mjs` et `images/victoire.webp`. La clé de progression et les six illustrations précédentes sont reprises.

La validation Chrome parcourt les six activités et leurs nouveaux écrans aux largeurs 360, 390, 430, 768, 1024 et 1440 px. Elle vérifie aussi le scénario de la danseuse, l’abandon après erreur, le rechargement, une revanche jusqu’à sa vérification autonome, le diagnostic et le Mode ultime. Les résultats sont affichés par le test. Les essais d’interaction physique sur Android et au lecteur d’écran restent à faire.
