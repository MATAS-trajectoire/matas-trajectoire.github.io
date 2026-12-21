// Briefs deliberately include details outside the questions.
const briefs = [
 ['Oliver','Last summer, Oliver went to Scotland with his parents. They visited Edinburgh and watched a football match. They stayed near the station. Oliver has also been to France twice, but he has never been to Italy.',
  'Did Oliver visit Edinburgh?|he|did|1;Did Oliver travel alone?|he|did|0;Has Oliver been to France?|he|has|1;Has Oliver been to Italy?|he|has|0'],
 ['Maya','Maya was at the rink on Tuesday afternoon with her cousin. She left her gloves in the changing room. She has found the gloves, but she has not found her scarf. Her skates are blue.',
  'Was Maya at the rink on Tuesday?|she|was|1;Was Maya at home when her cousin met her at the rink?|she|was|0;Has Maya found her gloves?|she|has|1;Has Maya found her scarf?|she|has|0'],
 ['The band','Lina and Tom were on stage at six. They played guitar and drums. Their keyboard player was ill. The two musicians have recorded one song and have not posted it online.',
  'Were Lina and Tom on stage at six?|they|were|1;Were Lina and Tom backstage at six?|they|were|0;Have Lina and Tom recorded a song?|they|have|1;Have Lina and Tom posted it online?|they|have|0'],
 ['The cycling club','Tu représentes ton équipe. Last Sunday, your team rode all the way to the lake. Nobody fell. The team has trained every week since April and has not entered a race yet.',
  'Did you reach the lake as a team?|we|did|1;Did you fall on Sunday?|we|did|0;Have you trained every week since April?|we|have|1;Have you entered a race yet?|we|have|0'],
 ['At the station','Tu joues le rôle de Sam et tu réponds pour toi seul. Yesterday, you bought a ticket to Bern. You took a tram to the station and caught the train. You have been to Bern before, but you have never visited its museum.',
  'Did you buy a ticket to Bern?|I|did|1;Did you miss the train?|I|did|0;Have you been to Bern before?|I|have|1;Have you visited the museum?|I|have|0'],
 ['Poppy the dog','Poppy was in the garden at noon yesterday. The gate was shut. Poppy found a ball under a tree. She has brought it into the kitchen, but she hasn’t eaten her lunch yet.',
  'Was Poppy in the garden at noon?|she|was|1;Was Poppy in the kitchen at noon?|she|was|0;Has Poppy brought the ball inside?|she|has|1;Has Poppy eaten her lunch?|she|has|0'],
 ['The blue bike','The blue bike was by the gym yesterday morning. A pupil moved it into the shed after lunch. Its back tyre has gone flat. Nobody has repaired it yet. The lock is yellow.',
  'Was the bike by the gym yesterday morning?|it|was|1;Was the bike in the shed yesterday morning?|it|was|0;Has the back tyre gone flat?|it|has|1;Has the bike been repaired?|it|has|0'],
 ['Game night','Eli and Max played a racing game on Friday. Eli won the first race and Max won the second. They have unlocked a new track, but they haven’t tried it yet. The new track goes through a forest.',
  'Did Eli win the first race?|he|did|1;Did Max win the first race?|he|did|0;Have Eli and Max unlocked a track?|they|have|1;Have Eli and Max tried the track?|they|have|0'],
 ['The class trip','Tu réponds pour tout ton groupe. Your group was at the museum on Wednesday morning and at the park in the afternoon. You have finished your report and haven’t printed it yet. The report has six pages.',
  'Were you at the museum on Wednesday morning?|we|were|1;Were you at the park on Wednesday morning?|we|were|0;Have you finished the report?|we|have|1;Have you printed it?|we|have|0'],
 ['Milo’s garden','On Saturday, Milo planted beans beside the fence. He watered them but forgot to label them. He has grown tomatoes before, but he has never grown carrots. He keeps his tools under the stairs.',
  'Did Milo water the beans?|he|did|1;Did Milo label the beans?|he|did|0;Has Milo grown tomatoes before?|he|has|1;Has Milo ever grown carrots?|he|has|0'],
 ['Zoe’s film','Zoé filmed a concert on Friday from the balcony. She used a school camera, not her phone. She has edited the sound. She has not added titles yet. The file is five minutes long.',
  'Did Zoé film the concert?|she|did|1;Did Zoé use her phone?|she|did|0;Has Zoé edited the sound?|she|has|1;Has Zoé added titles?|she|has|0'],
 ['The lost keys','The keys were on the teacher’s desk at eight. At lunch, a pupil took them to the office. They have been returned to their owner, but the school hasn’t found the yellow key ring.',
  'Were the keys on the desk at eight?|they|were|1;Were the keys at the office at eight?|they|were|0;Have the keys been returned?|they|have|1;Has the school found the key ring?|it|has|0'],
 ['The Saturday market','Tu es Lina et tu réponds pour toi seule. On Saturday, you sold cakes at a market. You did not sell any drinks. You have sold cakes there before, but you have never sold them at a school concert.',
  'Did you sell cakes on Saturday?|I|did|1;Did you sell any drinks?|I|did|0;Have you sold cakes at the market before?|I|have|1;Have you sold cakes at a school concert?|I|have|0'],
 ['The museum guide','The museum guide was by the entrance at nine. He showed us an old bicycle. He didn’t let us sit on it. He has written a book about trains, but he has never driven one.',
  'Was the guide by the entrance at nine?|he|was|1;Did the guide let us sit on the bicycle?|he|did|0;Has the guide written a book?|he|has|1;Has the guide driven a train?|he|has|0'],
 ['Two swimmers','Nora and Mila were at the pool on Monday. They swam for forty minutes and then went home. They have signed up for a race but haven’t paid the entry fee.',
  'Were Nora and Mila at the pool on Monday?|they|were|1;Did Nora and Mila stay for two hours?|they|did|0;Have Nora and Mila signed up for a race?|they|have|1;Have Nora and Mila paid the entry fee?|they|have|0'],
 ['The broken lamp','The lamp fell on the floor on Tuesday. It broke when it hit a chair. Sam has replaced the bulb, but he hasn’t replaced the broken switch. The bulb cost three francs.',
  'Did the lamp break on Tuesday?|it|did|1;Did the lamp hit the table?|it|did|0;Has Sam replaced the bulb?|he|has|1;Has Sam replaced the switch?|he|has|0'],
 ['The last match','Tu réponds en tant que gardienne de l’équipe, pour toi seule. You were on the pitch for the whole match. You caught a shot in the last minute. You have played four matches this year but haven’t scored a goal.',
  'Were you on the pitch for the whole match?|I|were|1;Did you leave before the final whistle?|I|did|0;Have you played four matches this year?|I|have|1;Have you scored a goal?|I|have|0'],
 ['The school play','Tu parles au nom de ton groupe. You were behind the stage at five. You performed at seven. The group has already made its costumes, but the members haven’t chosen the music for the next show.',
  'Were you behind the stage at five?|we|were|1;Did you perform at five?|we|did|0;Have you made your costumes?|we|have|1;Have you chosen the music for the next show?|we|have|0'],
 ['A holiday postcard','Alex visited Lisbon in July with his brother. They rode a tram to the top of a hill. Alex did not go to the beach. He has sent one postcard to his class and hasn’t sent one to his teacher.',
  'Did Alex visit Lisbon in July?|he|did|1;Did Alex go to the beach?|he|did|0;Has Alex sent a postcard to his class?|he|has|1;Has Alex sent a postcard to his teacher?|he|has|0'],
 ['The missing ball','The ball was on the basketball court at lunchtime. Nina found it beside the gate after school. She has given it back to the club. Nobody has found the bag that was lying next to it.',
  'Was the ball on the court at lunchtime?|it|was|1;Did Nina find the ball in the gym?|she|did|0;Has Nina given the ball back?|she|has|1;Has Nina found the bag?|she|has|0']
];
export const interviewGroups=briefs.map(([name,context,items])=>({
 name,context, items:items.split(';').map(item=>{
  const [source,pronoun,questionAux,yes]=item.split('|');
  const aux=questionAux==='were'&&pronoun==='I'?'was':questionAux;
  return [context,source,pronoun,aux,yes==='1',name];
 })
}));
