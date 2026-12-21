# The Time Masters — Les maîtres du passé

S-Cool · anglais · 17 activités. Les profils se sauvegardent dans le navigateur et se transfèrent par fichier JSON. Le PDF de Fred a servi à transcrire les 88 entrées et les 11 familles. Le fichier original n’est pas distribué.

| Espace | Activités |
|---|---|
| Irregular verbs | The Verb Collector, The Missing Forms, The Verb Families, The Irregular Memory |
| Regular verbs | The ED Factory, The Sound Detective |
| Past simple | Complete the Story, The Right Verb, The Sentence Transformer, The Past Simple Repair Shop |
| Present perfect | The Perfect Builder, Complete the Experience, The Time Detective, The Magic Words, Have You Ever…?, The Perfect Repair Shop |
| Réponses brèves | The Quick Answer, accessible depuis les deux temps |

## Banques V2

| Domaine | V1 | V2 | Ajout |
|---|---:|---:|---:|
| Past simple, phrases indépendantes | 30 | 150 | 120 |
| Present perfect, phrases indépendantes | 16 | 102 | 86 |
| Comparaison des temps | 8 | 60 | 52 |
| Réparation | 13 | 61 | 48 |
| Réponses brèves contextualisées | 12 | 92 | 80 |
| Fiches The Interview | 0 | 20 | 20 |
| Récits de cinq phrases | 0 | 10 | 10 |
| The Right Verb | 10 | 25 | 15 |

Les 80 nouvelles questions de réponses brèves sont rattachées aux 20 fiches. Les 50 phrases des récits s’ajoutent aux banques indépendantes. Les 88 verbes irréguliers apparaissent dans la banque indépendante du Past simple. Les 28 entrées régulières du carnet sont conservées. Quelques verbes supplémentaires apparaissent uniquement dans des contextes annotés.

La correction grammaticale tient compte du contexte, par exemple une période terminée (« yesterday ») ou une situation explicitement toujours en cours avec « since ». Références consultées : [British Council, Talking about the past](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/talking-about-past) et [Present perfect](https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-perfect).

## Visibilité et évaluation

La génération épuise les énoncés distincts et avertit si la sélection impose une série plus courte. Le parcours s’ouvre par étapes, avec un point de départ choisi explicitement. Une étape visant l’écriture exige aussi 80 % de réussites autonomes parmi les réponses écrites. Le Mode ultime garde les corrections pour le bilan, avec réécriture dans les ateliers de réparation.

Ma revanche garde les difficultés par compétence et par verbe lorsque ce dernier est connu. Les sauvegardes V1 conservent leurs données et les difficultés effectivement présentes au moment de l’export. Une erreur qui avait été remplacée en V1 ne peut pas être retrouvée. Le Daily Five suit séparément le prétérit et le participe et peut utiliser une sélection de verbes enregistrée. Les aides lexicales contribuent à un indicateur distinct.

## Vérifications

- `node anglais/time-masters/test.mjs` vérifie plus de 4 000 questions générées et 75 plateaux. Les tests V2 couvrent les volumes, les verbes, les options distinctes, les récits, les témoignages, les sélections, la coexistence des difficultés, la migration et les réponses écrites en réparation.
- Depuis la racine du dépôt, servir le site avec `python3 -m http.server 8679`, puis lancer `node anglais/time-masters/browser.test.cjs` avec Playwright. `CHROMIUM` permet de préciser le binaire. La recette parcourt les 17 activités et teste la reprise d’une série, d’un Memory et d’un récit, l’alternance des réponses dans un témoignage, le Mode ultime, la remédiation, le diagnostic, le parcours et le transfert entre deux contextes Chromium. Le carnet et les progrès sont testés à cinq largeurs.

## Limites

L’audio dépend des voix installées. Le transfert entre les deux postes du MATAS reste à valider en classe. Les quatre illustrations d’espace et les quatre illustrations de récit ou de témoignage sont des visuels thématiques partagés. Certaines difficultés rares ont trop peu d’exemples distincts pour les retirer après vérification ciblée. Les réponses écrites sont corrigées sur des formulations et variantes définies.
