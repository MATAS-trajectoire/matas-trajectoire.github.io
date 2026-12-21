# The Time Masters — Les maîtres du passé

Application statique de S-Cool. Les profils restent dans le navigateur et se transfèrent par fichiers JSON. Le PDF fourni a servi à transcrire les 88 entrées et les 11 familles. Le fichier original n’est pas distribué.

| Espace | Activités |
|---|---|
| Irregular verbs | The Verb Collector, The Missing Forms, The Verb Families, The Irregular Memory |
| Regular verbs | The ED Factory, The Sound Detective |
| Past simple | Complete the Story, The Right Verb, The Sentence Transformer, The Past Simple Repair Shop |
| Present perfect | The Perfect Builder, Complete the Experience, The Time Detective, The Magic Words, Have You Ever…?, The Perfect Repair Shop |
| Réponses brèves | The Quick Answer, accessible depuis les deux temps |

Le corpus comprend 88 verbes irréguliers, 28 réguliers et 107 énoncés contextualisés distincts. Ces énoncés couvrent notamment 30 phrases de Past simple, 16 de Present perfect, 8 comparaisons de temps, 13 phrases à vérifier dans les ateliers de réparation et 12 questions avec contexte pour les réponses brèves. La même phrase peut servir à entraîner deux compétences.

Les activités évaluées utilisent deux tentatives en entraînement. Le diagnostic, la vérification de Ma revanche et le Mode ultime en utilisent une seule, avec corrections différées. Les lignes à plusieurs champs valent une question. Les profils versionnés enregistrent le brouillon courant, la série exacte, les tentatives, les résultats et les plateaux de Memory. Les clés sont propres à cette famille.

Références consultées :

- PDF fourni par Fred, *Verbes irréguliers anglais (classés par ressemblances)*.
- [British Council, Past simple – irregular verbs](https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/past-simple-irregular-verbs)
- [British Council, Present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect)

## Vérifications

- `node anglais/time-masters/test.mjs` vérifie la structure du corpus, les variantes, 4 800 questions générées, 75 plateaux, des erreurs ciblées, les tentatives et un aller-retour de sauvegarde.
- `browser.test.cjs` utilise Playwright et Chromium. Depuis la racine du dépôt, servir le site avec `python3 -m http.server 8679`, puis lancer `node anglais/time-masters/browser.test.cjs`. `CHROMIUM` permet de préciser le binaire et `TEST_URL` permet de choisir l’adresse. La recette teste le bilan des 17 activités, la reprise de série et de Memory, le Mode ultime, Ma revanche, le diagnostic, The Daily Five, une étape du parcours, le transfert de profil dans un deuxième contexte et les écrans de référence/progrès à 360, 390, 768, 1024 et 1440 px.

## Limites de cette version

- Les banques contextualisées restent sous les volumes indicatifs. Les exercices de production corrigent des réponses définies et leurs variantes, sans analyse libre de l’anglais.
- La synthèse vocale requiert une voix anglaise du navigateur. La qualité du rendu audio et le transfert sur les deux postes du MATAS restent à vérifier en classe.
- La vérification autonome de Ma revanche exige trois exemples distincts. Certaines difficultés à faible couverture proposent de retravailler l’activité d’origine jusqu’à enrichissement du corpus.
- Le carnet et la vignette utilisent une seule illustration originale commune. Les illustrations spécifiques à chaque activité et les récits en plusieurs étapes restent à compléter.
