// Contexts are authored individually. The blank always marks the finite verb phrase.
export const past = [
 ['find','Yesterday, Emma ___ her keys under the sofa.'],
 ['buy','Last Saturday, Maya ___ a second-hand guitar.'],
 ['drink','After the race, Tom ___ a glass of cold water.'],
 ['write','Last night, Lina ___ a note to her neighbour.'],
 ['go','We ___ to the skatepark after school yesterday.'],
 ['make','On Sunday, Noah ___ a cake for his sister.'],
 ['leave','The train ___ at six this morning.'],
 ['meet','I ___ my teammates outside the gym yesterday.'],
 ['lose','During the match, Leo ___ his cap.'],
 ['hear','Ava ___ a strange noise in the attic last night.'],
 ['give','Nora ___ her old bike to her cousin last summer.'],
 ['swim','Last July, we ___ across the outdoor pool.'],
 ['read','Yesterday, I ___ a comic on the train.'],
 ['be','The doors ___ open when we arrived.','were'],
 ['be','The hall ___ empty after the concert.','was'],
 ['have','On Monday, we ___ lunch in the park.'],
 ['do','Eli ___ his homework before dinner yesterday.'],
 ['get','Yesterday, Mila ___ a message from her coach.'],
 ['study','Last night, Sam ___ for the science test.'],
 ['stop','The cyclist ___ at the red light this morning.'],
 ['travel','Last summer, we ___ by train across Switzerland.'],
 ['play','Zoé ___ chess with Alex yesterday.'],
 ['live','Their family ___ in Bern from 2017 to 2020.'],
 ['watch','We ___ a documentary in class yesterday.'],
 ['plan','Last week, I ___ a surprise for my brother.'],
 ['visit','I ___ the museum last Saturday.'],
 ['carry','After the show, Kai ___ the drums back to the van.'],
 ['help','On Tuesday, Ava ___ a new pupil find the gym.'],
 ['dance','They ___ together at the school show last May.'],
 ['try','I ___ the climbing wall on my first visit.']
];
export const perfect = [
 ['do','Emma ___ her homework, so she can join us now.','has'],
 ['write','Maya ___ three emails so far today.','has'],
 ['lose','I ___ my keys, so I can’t open the door.','have'],
 ['eat','We ___ all the sandwiches. There are none left.','have'],
 ['live','Lina ___ in Lausanne since 2020 and she still lives there.','has'],
 ['know','I ___ Noor for five years and we are still friends.','have'],
 ['visit','They ___ this museum three times so far.','have'],
 ['read','Sam ___ every book in the series so far.','has'],
 ['be','We ___ friends since primary school.','have'],
 ['make','I ___ enough tea for everyone. Help yourself!','have'],
 ['leave','The bus ___ already. We need to walk.','has'],
 ['find','Ava ___ her glasses. Now she can read again.','has'],
 ['move','My neighbours ___ to a new flat and still live there.','have'],
 ['clean','I ___ the screen. You can see the picture clearly now.','have'],
 ['start','The film ___ already. Let’s go in quietly.','has'],
 ['play','Nora ___ for the club since May, and she is still on the team.','has']
];
export const right = [
 ['It was very hot yesterday, so Tom ___ a glass of cold water.','drank','wrote','slept','wore','a glass of cold water = un verre d’eau froide'],
 ['It was cold outside, so Ava ___ a warm coat.','wore','swam','slept','rang','a warm coat = un manteau chaud'],
 ['The class went to the pool, and Lina ___ two lengths.','swam','bought','wore','drank','a length = une longueur de bassin'],
 ['Mila ___ the bell to signal the end of the round.','rang','slept','swam','wore','the end of the round = la fin de la manche'],
 ['At the karaoke night, Nora ___ her favourite song into the microphone.','sang','swam','drank','wore','into the microphone = dans le micro'],
 ['When their bike tyre went flat, the children ___ home on foot.','went','wore','drank','slept','on foot = à pied ; went flat = s’est dégonflé'],
 ['The bakery had one loaf left, so I ___ it for three francs.','bought','wore','swam','slept','a loaf = un pain'],
 ['At the shop, Alex ___ for the notebook with a five-franc coin.','paid','drew','drank','fell','a coin = une pièce'],
 ['We were hungry, so we ___ our sandwiches during the break.','ate','fell','slept','swam','during the break = pendant la pause'],
 ['I ___ my name at the top of the form with a black pen.','wrote','wore','swam','drank','at the top = en haut']
];
export const compare = [
 ['Last Saturday, we ___ to London.','went','have gone'],
 ['She ___ in Lausanne since 2020, and she still lives there.','has lived','lived'],
 ['We ___ the final match in 2021.','won','have won'],
 ['I ___ my phone yesterday, but I found it this morning.','lost','have lost'],
 ['So far, our team ___ every game this season.','has won','won'],
 ['I ___ my best friend when I was six.','met','have met'],
 ['We ___ this room since September and still use it every week.','have used','used'],
 ['She ___ to the club at exactly eight last night.','came','has come']
];
export const magic = [
 ['I have lived here ___ five years.','for','since','ever'],
 ['She has known Leo ___ last spring.','since','for','yet'],
 ['Have you ___ tried ice skating in your life?','ever','yet','since'],
 ['I haven’t finished the book ___, but I’m on the last chapter.','yet','since','ever'],
 ['I have ___ played this game in my life. Is it hard?','never','since','yet'],
 ['The bell has ___ rung, a second ago.','just','for','since'],
 ['You don’t need to wash the cups. I’ve ___ done it.','already','ever','since']
];
export const pastRepair = [
 ['Did you saw the film yesterday?','saw','see','base-did','Après did, utilise la base verbale.'],
 ['She didn’t went to class.','went','go','base-did','Didn’t porte le passé. Utilise la base verbale après lui.'],
 ['They was happy with the result.','was','were','be','Avec they, le prétérit de be est were.'],
 ['I goed home after the match.','goed','went','irregular','Le prétérit de go est irrégulier.'],
 ['We studyed together after school.','studyed','studied','spelling','Après une consonne, le y devient i devant -ed.'],
 ['The bus stoped outside the gym.','stoped','stopped','spelling','Dans stop, on double le p devant -ed.'],
 ['We walked home in the rain.',null,null,'repair','Walk est régulier. Walked convient ici.']
];
export const perfectRepair = [
 ['She has wrote three emails today.','wrote','written','participle','Après has, il faut le participe passé de write.'],
 ['He have eaten already.','have','has','aux','Avec he, l’auxiliaire est has.'],
 ['I have saw this film twice.','saw','seen','participle','Après have, il faut le participe passé de see.'],
 ['We have been here since three hours.','since','for','marker','Three hours mesure une durée. Utilise for.'],
 ['They has gone to the shop.','has','have','aux','Avec they, l’auxiliaire est have.'],
 ['I have known him since October.',null,null,'repair','Since introduit octobre, le point de départ.']
];
export const interviews = [
 ['Maya has finished the poster.','Has Maya finished the poster?','she','has',true, 'Maya est la sœur de Lina.'],
 ['Noah missed the bus this morning.','Did Noah catch the bus this morning?','he','did',false, 'Noah est le frère de Mila.'],
 ['Lina and Sam were at the gym at six.','Were Lina and Sam at the gym at six?','they','were',true],
 ['Alex’s first climbing lesson is tomorrow.','Has Alex tried climbing yet?', 'he','has',false, 'Alex est le frère de Zoé.'],
 ['Tu parles pour toi et ton équipe. Vous avez terminé le projet.','Have you finished the project?','we','have',true],
 ['Tu réponds pour toi seul. Tu as trouvé ton sac hier.','Did you find your bag yesterday?','I','did',true],
 ['La porte était fermée à midi.','Was the door open at noon?','it','was',false],
 ['Tu réponds pour toi seul. Tu n’as jamais voyagé en avion.','Have you ever flown?','I','have',false],
 ['Eli was on the school bus at eight.','Was Eli on the school bus at eight?','he','was',true, 'Eli est le frère de Nora.'],
 ['Mila was in Renens all day yesterday.','Was Mila in Geneva yesterday?','she','was',false, 'Mila est la sœur de Noah.'],
 ['Nora and Zoé have not found a drummer yet.','Have Nora and Zoé found a drummer yet?','they','have',false],
 ['Tu réponds pour ton groupe. Vous n’étiez pas au parc dimanche.','Were you at the park on Sunday?','we','were',false]
];
