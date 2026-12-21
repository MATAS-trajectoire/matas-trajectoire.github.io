// Each line defines a separate context. The blank covers the entire finite verb phrase.
const rows = text => text.trim().split('\n').map(line=>line.split('|'));
export const morePast=rows(`
be|The lights ___ off when we reached the campsite.|were
have|Our neighbours ___ a power cut on Monday evening.
do|I ___ the washing-up after dinner last night.
make|The art club ___ a model of the old station for the exhibition.
go|On Friday, the whole team ___ to the ice rink.
get|Sam ___ a postcard from Helsinki last week.
cut|The technician ___ a piece of cable to fit the lamp yesterday.
bet|I ___ my brother a biscuit that our team would win on Saturday.
let|Last night, the driver ___ us off near the stadium.
hurt|Ava ___ her wrist when she fell off her skateboard.
put|We ___ the spare key in a plant pot before we left.
shut|I ___ the window when the storm started.
burst|A tyre ___ halfway through Sunday's race.
hit|The ball ___ the crossbar in the final minute.
cost|The concert ticket ___ twenty francs last year.
spread|We ___ a blanket over the wet grass at lunch.
read|I ___ the signs carefully before we entered the cave.
quit|Leo ___ the band after its last concert in May.
burn|I ___ the toast while I was packing my school bag.
build|The pupils ___ a shelter out of branches on Tuesday.
send|Mila ___ a photo of the broken lock to the caretaker.
spend|We ___ the whole afternoon fixing our bikes on Sunday.
learn|At the workshop yesterday, we ___ how to fix a puncture.
lend|The librarian ___ me a charger during the study period.
shoot|Nora ___ a short film for the festival last summer.
lose|Our team ___ its first game by one point last week.
sit|Tom ___ next to the drummer at the rehearsal yesterday.
find|The ranger ___ tracks beside the river at dawn.
hear|We ___ an owl while we were walking home last night.
lay|Maya ___ the wet gloves on the radiator after practice.
pay|I ___ for my lunch with coins yesterday.
say|Our guide ___ goodbye at the ferry terminal on Monday.
sell|They ___ their old tent at a market last weekend.
tell|Nora ___ us a ghost story beside the campfire last night.
stand|I ___ at the back of the hall during the concert.
understand|Sam finally ___ the instructions after the teacher drew a diagram.
win|Our school ___ the quiz at the town hall last Tuesday.
buy|I ___ these headphones last month at the station.
bring|Elena ___ homemade bread to the picnic last Saturday.
fight|The two dogs ___ over a stick until their owner called them.
think|At first, I ___ the message was a joke.
catch|Noah ___ the last train home after the match.
teach|A volunteer ___ us how to read a map yesterday.
bleed|My nose ___ for a few minutes after the ball hit me.
feed|We ___ the goats before we left the farm yesterday.
feel|I ___ much better after a short rest yesterday afternoon.
keep|The vet ___ the rabbit overnight on Friday.
meet|Last spring, we ___ the author of our favourite comic.
sleep|All three of us ___ in the tent on Friday night.
dream|Last night, I ___ about getting lost in an empty museum.
mean|When I wrote « bank » in yesterday's riddle, I ___ the side of the river.
lead|The guide ___ us through the narrow tunnel on Thursday.
leave|I ___ my umbrella on the tram yesterday morning.
become|Sam ___ team captain at the start of last season.
come|My cousin ___ to our house for dinner on Sunday.
overcome|The band ___ a sound problem just before its first performance.
run|I ___ home in the rain after the bus left without me.
beat|Our team ___ the defending champions in the final.
bite|A mosquito ___ my arm while we were fishing.
choose|We ___ the quietest spot for our picnic on Sunday.
eat|I ___ an apple while I waited for the bus yesterday.
drive|My aunt ___ us to the pool on Wednesday.
fall|A branch ___ across the path during the storm last night.
forbid|The coach ___ us to play on the wet pitch yesterday.
forget|I ___ my swimming cap at the pool last Friday.
forgive|Maya ___ me after I apologised at lunch.
freeze|The water in the bucket ___ overnight.
give|Last week, the club ___ each volunteer a new T-shirt.
hide|Noah ___ the birthday gift inside an empty cereal box.
speak|I ___ to the sound engineer before the concert.
steal|Someone ___ a bike from outside the library last night.
ride|We ___ our bikes along the canal on Sunday.
write|I ___ a review of the film for the school website last week.
begin|The meeting ___ at half past ten yesterday.
drink|I ___ the last of the orange juice at breakfast.
ring|The doorbell ___ halfway through dinner last night.
sing|Lina ___ the opening song at Friday's concert.
swim|We ___ to the other side of the river last August.
bear|Last winter, this beam ___ the weight of the roof by itself.
swear|He ___ that he had locked the door before he left.
tear|I ___ the map by mistake as I unfolded it.
wear|Mila ___ her blue scarf to the match on Saturday.
draw|Sam ___ a floor plan of the cabin before we set off.
blow|The wind ___ my hat into the river yesterday.
fly|A flock of geese ___ over our camp at sunrise.
grow|We ___ tomatoes on our balcony last summer.
know|I ___ the answer as soon as I saw the picture.
throw|The goalkeeper ___ the ball to a teammate in the final minute.
work|We ___ on our science project until six on Thursday.
watch|The class ___ a documentary about owls on Friday.
wash|I ___ the mud off my boots when I got home.
clean|We ___ the instruments after the concert on Saturday.
help|A classmate ___ me carry the speakers downstairs.
want|I ___ a window seat, so I arrived early for the flight.
start|The game ___ late because the lights went out.
open|The caretaker ___ the gym for us at seven.
move|They ___ to a smaller flat in March.
like|I ___ last night's film because it made me laugh.
dance|We ___ outside until the rain started.
need|I ___ a spare battery during the trip on Monday.
decide|We ___ to walk home after missing the tram.
study|Nora ___ the route before Sunday's cycling trip.
try|I ___ the orange helmet before choosing the blue one.
carry|The players ___ the injured goalkeeper off the pitch.
cry|The child ___ when his kite fell into the river.
play|Our band ___ three songs at the school festival.
enjoy|We ___ the open-air cinema last night.
stay|I ___ at my uncle's house during the holidays.
stop|The music ___ as soon as the microphone broke.
plan|Maya ___ last Saturday's surprise picnic with two friends.
drop|I ___ my ticket on the way to the platform.
chat|We ___ with the goalkeeper after Sunday's match.
travel|I ___ from Geneva to Milan last month.
cancel|The club ___ practice when it started to hail.
visit|My class ___ a radio studio on Tuesday.
be|The last question ___ harder than the others yesterday.|was
go|I ___ to the wrong platform before I checked the ticket.
write|The coach ___ our names on the back of a poster.
see|We ___ a blue light in the forest when we stopped for water.
`).filter(([verb])=>verb!=='see');
export const morePerfect=rows(`
be|Mila and I ___ on the same team since September.|have
have|I ___ this bike since I was twelve, and I still use it.|have
do|We ___ all the jobs on the list. We can take a break now.|have
make|I ___ a new copy of your key. Here it is.|have
go|Nora ___ to the station. She isn't home right now.|has
get|I ___ my exam results. Shall we open the envelope together?|have
cut|I ___ the paper into squares. The blue pile is for you.|have
let|I ___ the dog in. He's in the kitchen now.|have
hurt|Ava ___ her ankle, so she can't play today.|has
put|I ___ all the clean cups on the shelf. Help yourself.|have
shut|We ___ every window. The rain can't get in now.|have
burst|A pipe ___ in the hall. There is water everywhere.|has
hit|I ___ the target twice so far. I have one shot left.|have
cost|The repairs ___ us fifty francs so far.|have
spread|We ___ the maps across the table. Come and look.|have
read|Lina ___ the first two chapters so far.|has
quit|He ___ the band. They are looking for a new singer.|has
burn|Sam ___ the onions. We'll need a fresh pan.|has
build|We ___ a ramp, so everyone can get into the hall now.|have
send|The library ___ a reminder. The books are due tomorrow.|has
spend|We ___ half our budget so far.|have
learn|I ___ all the dance steps. I'm ready for the show.|have
lend|I ___ my charger to Ava. You'll need to ask her.|have
lose|The club ___ only one match this season so far.|has
sit|I ___ in this seat since nine, and nobody has asked me to move.|have
find|We ___ another route, so we can avoid the closed road.|have
hear|Nobody ___ from Noah since he left for camp.|has
lay|I ___ a blanket over the wet bench. You can sit down.|have
pay|Nora ___ for the tickets. We don't owe anything now.|has
say|The teacher ___ we can go home as soon as we finish.|has
sell|They ___ all the concert tickets. There are none left.|have
tell|Mila ___ us about the change, so we know where to meet.|has
stand|I ___ here since the doors opened, and the queue hasn't moved.|have
understand|Sam ___ my jokes ever since we first met.|has
win|Our team ___ four games so far this season.|has
buy|We ___ a spare tent, so there is room for two more people.|have
bring|I ___ some sandwiches. Would you like one?|have
fight|We ___ hard for a new skatepark and the campaign continues.|have
think|We ___ of a way to fix the lamp. Can you pass me the tape?|have
catch|The goalkeeper ___ every shot so far.|has
teach|I've trained with Lina for a month. She ___ me three new moves so far.|has
feed|Maya ___ the cat. Its bowl is empty again.|has
feel|I ___ ill since lunch and still need to lie down.|have
keep|We ___ the first photo since our holiday. It's in this box.|have
meet|I ___ all my new teammates except Tom, who arrives tonight.|have
sleep|I ___ badly since the builders moved in next door.|have
dream|She ___ of taking this trip for years and is finally ready to book it.|has
lead|Nora ___ the club since May and she is still its captain.|has
leave|The bus ___ the station already. We will have to wait for the next one.|has
become|The trail ___ too wet to use, so we'll take the road.|has
come|The guests ___. We can put the food on the table now.|have
overcome|We ___ the biggest problem. The machine finally works.|have
run|I ___ five kilometres so far today and still have two left.|have
beat|We ___ the champions twice so far this season.|have
bite|A dog ___ my hand. Look, it's still bleeding.|has
choose|We've looked at all the routes, and I ___ the shortest one.|have
eat|My friends ___ lunch already, but I still need to get something.|have
drive|We ___ three hundred kilometres so far today.|have
fall|A tree ___ across the road and is blocking the traffic.|has
forget|I ___ the code. Could you open the door for me?|have
forgive|She ___ me, and we're friends again.|has
freeze|The lake ___, so we can't take the boat out.|has
give|Milo ___ us the spare keys. We can open the hall now.|has
hide|I ___ the present under the stairs. Please don't move it.|have
speak|I ___ to the coach, so I know where to go tomorrow.|have
steal|Somebody ___ my bike. The lock is lying on the ground.|has
ride|I ___ this bike every summer since I was ten.|have
write|I ___ the first page. Could you check it before I continue?|have
begin|The rehearsal ___, so please close the door quietly.|has
drink|Someone ___ all the milk and we can't make pancakes.|has
ring|The bell ___ twice so far, but the doors are still closed.|has
sing|We ___ this song at every show this year so far.|have
swim|She ___ in three races so far this week.|has
swear|I ___ to keep it a secret, so please don't ask me again.|have
tear|I ___ the pocket on my jacket. Can it be repaired?|have
wear|My cousin ___ glasses since primary school.|has
draw|We ___ a map of the woods. Bring it with you.|have
blow|The wind ___ the tent down. We need somewhere else to sleep.|has
fly|My brother ___ to five countries so far.|has
grow|The plants ___ so tall that they are touching the roof.|have
know|We ___ each other since we joined the choir.|have
throw|I ___ the torn poster away. It isn't in the bag.|have
work|My parents ___ in this shop since June and still work here.|have
wash|I ___ the paintbrushes. They are drying by the sink.|have
plan|We ___ the trip and are ready to book the tickets.|have
travel|She ___ by train every day since the buses stopped running.|has
`);

export const stories = [
 ['The lost badge','past',rows(`
leave|Yesterday, Lena ___ the sports hall at four.
hear|On the stairs, she ___ a metallic sound.
find|She ___ a badge under the last step.
read|She ___ the name on the back.
give|On her way out, she ___ it to the caretaker.
`)],
 ['A night under canvas','past',rows(`
go|Last Friday, we ___ to a campsite by the lake.
put|We ___ our sleeping bags inside the tent.
eat|For dinner, we ___ soup by the fire.
wake|In the night, we ___ when the wind rose.||woke
move|We ___ the tent behind a stone wall.
`)],
 ['The wrong platform','past',rows(`
buy|On Monday, Tom ___ a ticket from the machine.
stand|He ___ on platform two for ten minutes.
hear|Then he ___ a new announcement.
run|He ___ up the stairs to platform three.
catch|He ___ the train just before the doors shut.
`)],
 ['The radio interview','past',rows(`
come|Yesterday, a reporter ___ to our school.
bring|She ___ a small recorder.
ask|She ___ us about the new library.||asked
speak|Noah ___ about the comics club.
send|Later that day, she ___ us a link to the recording.
`)],
 ['A goal in the rain','past',rows(`
begin|The match ___ at noon on Saturday.
fall|After five minutes, our goalkeeper ___ in the mud.
get|She ___ to her feet without any help.
catch|She ___ a long shot near the goalpost.
win|Our team ___ by one goal in the end.
`)],
 ['The little repair shop','past',rows(`
sit|On Tuesday, Kai ___ at the workbench after class.
take|He ___ the back off a broken clock.||took
find|He ___ a loose wire inside it.
fix|He ___ the wire with a small tool.||fixed
ring|At six, the clock ___ again.
`)],
 ['Ready for the hike','perfect',rows(`
check|I ___ the weather. It should stay dry.|have|checked
pack|Mila ___ a waterproof jacket anyway.|has|packed
put|We ___ the map in the front pocket.|have
make|Sam ___ sandwiches for everyone.|has
fill|I ___ both bottles, so we can leave now.|have|filled
`)],
 ['The exhibition opens soon','perfect',rows(`
hang|We ___ the paintings in the hall. Come and see them.|have|hung
draw|Noor ___ a map to help visitors find each room.|has
send|I ___ invitations to the families.|have
write|Sam ___ labels for the paintings.|has
clean|The volunteers ___ the entrance. Everything is ready now.|have
`)],
 ['Our first concert','perfect',rows(`
choose|We ___ four songs for our first concert.|have
learn|I ___ all the words. I don't need the sheet now.|have
bring|Our drummer ___ a set of spare sticks.|has
set|The technician ___ the speakers by the doors.|has|set
test|We ___ the microphones. They are ready to use.|have|tested
`)],
 ['The garden report','perfect',rows(`
grow|The seedlings ___ so tall that we need bigger pots.|have
build|Maya ___ a wooden shelf for the pots.|has
buy|We ___ two bags of soil. They are beside the shed.|have
find|Sam ___ a sunny spot for the tomatoes.|has
plan|We ___ the next steps and are ready to start.|have
`)]
];

export const advancedRight=rows(`
Emma thought her phone was lost. She checked the last place she had used it and finally ___ it under a pile of papers.|found|lost|bought|broke|a pile = une pile|2
The jacket cost £30. I handed the assistant £50 and she ___ me £20 in change.|gave|told|kept|drew|in change = en monnaie|2
The brown dog had not eaten all day. As soon as its owner came home, she ___ it some food.|fed|led|sold|taught|as soon as = dès que|2
Mila didn’t want anyone to see the surprise before lunch, so she ___ the box behind the curtains.|hid|found|bought|sold|curtains = rideaux|2
I needed ten francs to buy my ticket, so I asked Ava for help. She ___ me the money, and I paid her back the next day.|lent|paid|sold|spent|paid back = remboursé|3
The sign said « No swimming ». The lifeguard ___ us to get in, even though the water looked calm.|forbade|taught|led|sent|lifeguard = maître-nageur|3
The cardboard box was wet and heavy. When I picked it up, the bottom ___ and the books fell out.|tore|froze|grew|rang|picked it up = soulevé|3
I didn’t recognise the tune at first. Then I ___ the words and remembered where I had heard it.|heard|wrote|forgot|taught|tune = air, mélodie|2
The scoreboard showed 2–2 until the final minute. We scored again and ___ the match 3–2.|won|lost|bought|found|scoreboard = tableau des scores|2
We had no key and the window wouldn’t open, so we ___ outside until the caretaker arrived.|stood|rode|drew|wore|caretaker = concierge|2
There was nobody on the other side of the gate, but leaves flew past my feet. The wind ___ it shut.|blew|kept|found|cut|shut = fermé|3
The thief didn’t want the police to find the stolen spare key, so he ___ it under a loose floorboard before he left.|hid|found|bought|lost|floorboard = latte de plancher|3
The tram had already left and the rain was getting heavier. A neighbour noticed me waiting and ___ me a lift instead.|gave|sold|paid|left|a lift = un trajet en voiture|3
I didn’t want to buy an umbrella before checking whether mine could be repaired. I ___ the broken umbrella with me to the shop and showed it to the assistant.|brought|left|sold|kept|assistant = vendeur·euse|3
The guide knew the route and wanted us to stay together. When the path split in two, she walked ahead and ___ us down the safer path.|led|left|lost|kept|split = se séparer|3
`);

// The pairing is intentionally authored: one form is incompatible with a bounded
// past-time frame or an explicitly continuing state.
export const moreCompare=rows(`
Yesterday at noon, I ___ a strange sound outside.|heard|have heard
We ___ our cousins in Geneva last Sunday.|visited|have visited
In 2022, the club ___ a new pool.|built|has built
Maya ___ her bike in May of last year.|sold|has sold
On Tuesday evening last week, we ___ the music room.|cleaned|have cleaned
My aunt ___ from Zurich to Paris last Friday.|flew|has flown
In 2019, my sister ___ the first prize.|won|has won
Last Wednesday, they ___ home in the rain.|walked|have walked
At eight last night, the phone ___ twice.|rang|has rung
On the way to school yesterday, I ___ my lunch bag.|dropped|have dropped
Milo ___ the door when we left yesterday.|shut|has shut
Last July, the pupils ___ a choir at camp.|started|have started
She ___ ten francs for the ticket last week.|paid|has paid
We ___ dinner outside on Monday night last week.|ate|have eaten
Yesterday, the coach ___ that the match was cancelled.|said|has said
At the end of last year's show, they ___ a song together.|sang|have sung
We ___ the last bus at midnight yesterday.|caught|have caught
Nora ___ a blue dress to the party last Saturday.|wore|has worn
In 2020, my grandmother ___ me to sew.|taught|has taught
Our class ___ the school garden in June of last year.|planned|has planned
Last winter, the lake ___ during two very cold nights.|froze|has frozen
We ___ about the accident when we got home last night.|spoke|have spoken
In last year's tournament, he ___ three games in a row.|lost|has lost
Last year, the twins ___ the whole summer near the sea.|spent|have spent
I ___ the new coach at yesterday's meeting.|met|have met
During the 2018 heatwave, the garden ___ completely dry.|became|has become
The band ___ a new drummer last October.|chose|has chosen
The tree ___ down in last night's storm.|fell|has fallen
Last Monday, I ___ your umbrella under the stairs.|found|have found
On Friday last week, the caretaker ___ us into the hall.|let|has let
In 2023, our teacher ___ a book about local history.|wrote|has written
Last night, Mila ___ the first two chapters of the book.|read|has read
We ___ the camera when we unpacked yesterday.|found|have found
The sun ___ the back of my neck last summer.|burnt|has burnt
Last Tuesday, Maya ___ her sports bag on the tram.|left|has left
At the start of the race yesterday, she ___ a sharp pain.|felt|has felt
Yesterday morning, I ___ the wet clothes by the radiator.|laid|have laid
Our neighbours ___ to Rome in 2021.|moved|have moved
I ___ this bike since 2021 and I still ride it every day.|have had|had
We ___ Noor for six years and we're still in touch.|have known|knew
He ___ here since March and still works here.|has worked|worked
They ___ in this flat since 2019 and still live upstairs.|have lived|lived
I ___ this bag since primary school and use it every day.|have kept|kept
She ___ glasses since childhood and still wears them.|has worn|wore
We ___ friends since school and we still speak every week.|have been|were
Maya ___ the group since January and is still its leader.|has led|led
Noor ___ at the youth centre since last spring and still goes there every Thursday.|has helped|helped
He ___ at this club since September and is still on the team.|has played|played
I ___ happy with the new routine ever since it began, and I still am.|have been|was
She ___ the shop on Mondays since it first opened and still does.|has opened|opened
They ___ the same classroom since term began, and they're still there.|have used|used
The statue ___ by the gate since 1980 and it's still there today.|has stood|stood
`);

const repairLines=rows(`
went|go|Did Maya ___ to the pool on Monday?|go
ate|eat|Did we ___ the last sandwich?|eat
found|find|They didn't ___ the spare key.|find
saw|see|Did you ___ the film last night?|see
bought|buy|Did I ___ the right ticket?|buy
took|take|Did they ___ the last train?|take
drove|drive|He didn't ___ to the match.|drive
swam|swim|We didn't ___ in the river.|swim
rang|ring|Did the phone ___ just now?|ring
wrote|write|Did Noah ___ that note?|write
spoke|speak|She didn't ___ to the guide.|speak
rode|ride|Did you ___ your bike yesterday?|ride
began|begin|The film didn't ___ at eight.|begin
chose|choose|Did you ___ that jacket?|choose
was|were|Maya and Sam ___ at the station yesterday.|be
were|was|The shop ___ closed on Monday.|be
were|was|He ___ on the first bus yesterday.|be
was|were|We ___ there before lunch.|be
playeded|played|Sam ___ chess last night.|play
stoped|stopped|The car ___ at the gate yesterday.|stop
tryed|tried|I ___ to call you last night.|try
carryed|carried|She ___ the kit onto the stage.|carry
liveed|lived|We ___ in London in 2020.|live
planed|planned|We ___ the trip before the holidays.|plan
`);
export const morePastRepair=repairLines.map(([bad,good,source,verb])=>{
 const skill=verb==='be'?'be':source.includes('Did ')||source.includes("didn't")?'base-did':'spelling';
 const explain=skill==='be'?'Au prétérit de be, accorde was ou were avec le sujet.':skill==='base-did'?'Did porte le passé. Le verbe qui suit reste à la base.':'Compare la base et la terminaison du verbe régulier.';
 return [source.replace('___',bad),bad,good,skill,explain,verb];
});
const perfectLines=rows(`
went|gone|Maya has ___ to the rink. She isn't home.|go
sang|sung|Nora has ___ at every show so far.|sing
drank|drunk|The dog has ___ all its water.|drink
ate|eaten|We have ___ everything in the bag.|eat
drove|driven|Milo has ___ fifty kilometres so far.|drive
fell|fallen|A book has ___ off the shelf.|fall
took|taken|Someone has ___ my seat.|take
chose|chosen|My classmates have ___ a new mascot.|choose
gave|given|I have ___ the spare key to Ava.|give
swam|swum|She has ___ in three races so far.|swim
began|begun|The show has ___, so be quiet.|begin
spoke|spoken|I have ___ to the coach already.|speak
rode|ridden|They have ___ ten kilometres so far.|ride
broke|broken|Sam has ___ his glasses again.|break
wrote|written|We have ___ the first page already.|write
tore|torn|I have ___ a page out by mistake.|tear
wore|worn|I have ___ this bracelet for years.|wear
flew|flown|She has ___ to Canada twice.|fly
drew|drawn|Noah has ___ a map for us.|draw
blew|blown|The wind has ___ the gate open.|blow
grew|grown|The plants have ___ a lot this week.|grow
threw|thrown|I have ___ the wrapper away.|throw
knew|known|We have ___ the family since 2021.|know
saw|seen|I have ___ the whole series twice.|see
`);
export const morePerfectRepair=perfectLines.map(([bad,good,source,verb])=>[source.replace('___',bad),bad,good,'participle',
 `Après have ou has, utilise le participe passé. ${verb} — ${bad} — ${good}. ${bad} est le Past simple.`,verb]);
morePast.push(['draw','Last Thursday, Zoé ___ a comic about her bus journey.'],['eat','At yesterday’s picnic, we ___ lunch under an oak tree.']);

const glossary = rows(`
crossbar|barre transversale
puncture|crevaison
caretaker|concierge
headphones|casque audio
waterproof|imperméable
workbench|établi
scoreboard|tableau des scores
changing room|vestiaire
entry fee|frais d’inscription
school hall|salle polyvalente
campsite|terrain de camping
sleeping bags|sacs de couchage
spare|de rechange
shelter|abri
pitch|terrain de sport
attic|grenier
headlamp|lampe frontale
mud|boue
shed|abri de jardin
choir|chorale
skatepark|parc de skate
ferry terminal|terminal du ferry
wrapper|emballage
queue|file d’attente
tyre|pneu
neighbour|voisin·e
raincoat|imperméable
blind|store
seedlings|jeunes plants
`);
export function lexicalHelp(text){
 return glossary.filter(([en])=>text.toLowerCase().includes(en)).map(([en,fr])=>en+' = '+fr).join(' · ');
}
