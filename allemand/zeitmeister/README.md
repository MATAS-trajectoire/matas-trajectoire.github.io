# Die Zeitmeister — Les maîtres du temps

Application S-Cool pour pratiquer les verbes allemands. Le carnet reprend les 100 infinitifs du document transmis, dans son ordre, puis 30 compléments S-Cool. Il distingue les deux ensembles et couvre 36 verbes à particule séparable. L’ordre d’origine correspond au document de Fred.

## Activités

| Axe | Activités |
|---|---|
| Mémoriser | Der Verbsammler, Die fehlenden Formen, Das Verb-Memory, Die Verbfamilien |
| Conjuguer | Der Präsens-Meister, Die Partizip-Fabrik, Haben oder sein?, Der Perfekt-Baumeister |
| Construire | Die Satzklammer, Die Modalverb-Mission, Die Reparaturwerkstatt, Der Partikel-Meister |
| Comprendre | Das richtige Verb, Die Verbpaare, Der Zeitdetektiv |
| Réinvestir | Die Zeitmaschine, Die Geschichte, Das Interview, Die grosse Herausforderung |

## Corpus

- 150 situations de base pour la conjugaison, dont un contexte spécifique de *schaffen* au sens de créer. Ces situations peuvent servir aux quatre temps et comptent une seule fois dans le volume.
- 75 phrases suivent les 15 récits de cinq étapes. Les 20 témoignages donnent lieu à 22 questions.
- 8 exercices de choix lexical, 8 sur les modaux, 8 contrastes lexicaux, 9 phrases à vérifier ou réparer et 3 constructions ciblées supplémentaires sur la pince verbale.
- Les 130 verbes apparaissent dans une situation principale ou un exercice de modal. Le jeu des particules propose 80 questions ; ce nombre réutilise des situations de conjugaison et inclut des questions hors contexte.

## Pédagogie et sauvegarde

Les formes principales sont enregistrées explicitement. Les terminaisons suivent les types de verbes et les paradigmes particuliers font l’objet d’entrées spécifiques. Les formes en ss suivent l’usage suisse. La validation accepte les variantes répertoriées en ß. Le choix de l’auxiliaire dépend du contexte, dont *fahren*, *ausziehen* et les variantes régionales des verbes de posture. Les récits et témoignages s’enregistrent avec les questions.

Le parcours, le diagnostic, les révisions quotidiennes, Ma revanche et le Mode ultime opèrent sur des profils enregistrés dans le navigateur. Le Mode ultime conserve les corrections pour le bilan. Les séries épuisent les questions distinctes et signalent une sélection insuffisante. Les fichiers JSON versionnés permettent le transfert entre navigateurs. Les profils des autres familles utilisent leurs propres clés.

## Références consultées

- Document Word fourni par Fred, *La liste des 100 verbes allemands les plus utilisés*.
- [IDS grammis, variantes régionales du Perfekt avec haben et sein](https://grammis.ids-mannheim.de/fragen/87).
- [Chancellerie fédérale suisse, Leitfaden zur deutschen Rechtschreibung](https://www.bk.admin.ch/dam/bk/de/dokumente/sprachdienste/sprachdienst_de/rechtschreibleitfaden-2017.pdf).
- [Goethe-Institut, repères grammaticaux et lexicaux](https://lernen.goethe.de/deutschonline/C1/PDF/DTonlineC1_K01-K14_GR-RM_Rueckschau_DE-1.pdf).

## Vérifications

- `node allemand/zeitmeister/test.mjs` vérifie la structure des 130 entrées, 18 paradigmes de référence, la couverture des récits et des témoignages, 5 216 questions générées, 16 plateaux, les variantes orthographiques, les auxiliaires, les deux tentatives et les sauvegardes.
- Servir le dépôt par `python -m http.server 8697`, puis lancer `node allemand/zeitmeister/browser.test.cjs` avec Playwright et Chromium. `CHROMIUM` et `TEST_URL` sont configurables. La recette teste les 19 activités, les reprises du Memory et d’un exercice, l’ordre des corrections du Mode ultime, une étape du parcours, le diagnostic, les révisions, le transfert de profils et cinq largeurs entre 360 et 1 440 px.

## Limites de la première version

Plusieurs banques locales restent sous les objectifs du cahier des charges, en particulier les modaux, les contrastes lexicaux et la réparation. Les témoignages proposent principalement une question chacun. Les 15 récits utilisent le présent. L’illustration commune est optimisée en WebP. Les formats disponibles varient selon l’activité et l’écriture est corrigée à partir de formulations contrôlées. La vérification externe s’est concentrée sur les paradigmes et constructions à risque ; une validation indépendante exhaustive de chaque forme reste à faire. Les voix allemandes et le transfert entre les deux postes du MATAS restent à vérifier sur place.
