# Look & Describe · What are they doing?

Activité S-Cool pour l’anglais 9e, unité 1 **Free time**. Les trois modes utilisent un stockage local propre. La scène reste consultable, avec une vue agrandie que l’élève peut faire défiler sur petit écran.

## Vocabulaire et contenu

Les activités viennent de la liste *English in Mind 9e Language Builder*, unité 1, Active wordlist, pages imprimées 10–11. Le socle reprend *take photos*, *go cycling*, *paint pictures*, *read comics*, *play an instrument* et *look after a pet*. Les activités *play chess*, *do puzzles*, *make models* et *go fishing* sont des compléments VP du fascicule. Les modèles concrétisent certaines expressions, par exemple *playing the guitar* et *looking after a dog*.

Les trois panoramas sont originaux. Chaque scène comporte six personnages, dont deux partagent une activité. Les douze portraits du Club mystère servent de repères dans les questions. Les étiquettes suivent les positions dans les panoramas.

L’entraînement contient trois questions de reconnaissance, trois de construction et trois de production. La forme *I am* est travaillée par prise de rôle, avec une consigne explicite. Le Mode ultime choisit une autre scène après un entraînement et donne son bilan après les neuf réponses. La revanche redonne un exemple et un exercice ciblé. Seule la vérification autonome retire la difficulté enregistrée.

## Réutiliser la famille

1. Ajouter une scène dans `data.mjs`, avec son image WebP, les personnages, leurs coordonnées en pourcentage et les identifiants d’activités. Conserver quatre personnes seules et un duo pour le parcours actuel.
2. Décrire l’action par sa base, son participe, son complément, ses variantes admises et une aide lexicale. Vérifier chaque geste dans l’image avant de fixer les données.
3. Adapter `check.mjs` pour les règles de la langue visée, puis compléter `test.mjs`. Le verdict enregistre un code uniquement lorsque la difficulté est identifiable.
4. Réutiliser le rendu et la progression dans `app.mjs`, avec une clé de stockage dédiée si l’activité change. La palette et les composants de base importent la feuille du Club mystère V2 en lecture seule.

## Vérifier

- `node test.mjs` vérifie les douze personnages, le singulier et le pluriel, 54 questions générées, les contractions, les synonymes, les erreurs ciblées et un aller-retour dans un stockage simulé.
- `validation.html` exécute les deux parcours complets dans un navigateur à 360, 390, 430, 768, 1024 et 1440 px. Il vérifie les images, le zoom, le débordement et les scores. À 390 px, il injecte une erreur d’accord, puis teste la revanche jusqu’à réussite après un échec. Les tests utilisent un stockage de session distinct.
- Le diff Git doit se limiter au lien de la bibliothèque et aux nouveaux fichiers de Look & Describe.

Le moteur reconnaît les formes et synonymes explicitement couverts. Une paraphrase imprévue reçoit une invitation à préciser la réponse, sans diagnostic inventé. La navigation tactile native et un audit au lecteur d’écran nécessitent des essais sur appareils physiques.
