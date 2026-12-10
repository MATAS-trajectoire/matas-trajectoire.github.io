export const motto='Parce que progresser, c’est cool !';
const characters=[
 ['maya','Maya','she'],['noah','Noah','he'],['lina','Lina','she'],['sam','Sam','he'],
 ['ava','Ava','she'],['eli','Eli','he'],['zoe','Zoé','she'],['tom','Tom','he'],
 ['nora','Nora','she'],['leo','Leo','he'],['mila','Mila','she'],['alex','Alex','he']
];
export const people=Object.fromEntries(characters.map(([id,name,pronoun])=>[id,{id,name,pronoun}]));
export const activities=Object.fromEntries([
 ['photo','take','taking','photos','prendre des photos','prendre = take · photo = photo / picture',['taking pictures','taking photographs','taking a photo','taking a picture','taking a photograph'],['take pictures','take photographs','take a photo','take a picture']],
 ['cycle','go','going','cycling','faire du vélo','faire du vélo = go cycling · vélo = bike',['riding a bike','riding a bicycle','cycling'],['ride a bike','ride a bicycle','cycle']],
 ['paint','paint','painting','a picture','peindre un tableau','peindre = paint · tableau = picture',['painting','painting pictures','painting a painting'],['paint pictures']],
 ['comic','read','reading','comics','lire des BD','lire = read · BD = comic / comic book',['reading a comic','reading a comic book','reading comic books','reading a book'],['read a comic','read a comic book','read comic books','read a book']],
 ['chess','play','playing','chess','jouer aux échecs','jouer = play · échecs = chess',[],[]],
 ['guitar','play','playing','the guitar','jouer de la guitare','jouer = play · guitare = guitar',['playing guitar','playing an acoustic guitar','playing a guitar','playing an instrument'],['play guitar','play a guitar','play an instrument']],
 ['puzzle','do','doing','a puzzle','faire un puzzle','faire = do · puzzle = puzzle / jigsaw',['doing a jigsaw puzzle','putting together a puzzle','doing a jigsaw','doing puzzles'],['do a jigsaw puzzle','do puzzles']],
 ['model','make','making','a model','fabriquer une maquette','fabriquer = make / build · maquette = model',['making a model plane','making a model airplane','building a model','building a model plane','building a model airplane','making models'],['build a model','make a model plane','build a model plane','make models']],
 ['fish','go','going','fishing','pêcher','pêcher = go fishing / fish',['fishing'],['fish']],
 ['pet','look','looking','after a dog','s’occuper d’un chien','s’occuper de = look after · chien = dog',['looking after a pet','looking after the pet','looking after the dog','giving a dog water','giving the dog water','giving water to a dog','giving water to the dog','pouring water into a bowl','taking care of a dog','taking care of the dog'],['look after a pet','give a dog water','give the dog water','give water to a dog','take care of a dog']]
].map(([id,base,ing,object,fr,help,aliases,baseAliases])=>[id,{id,base,ing,object,fr,help,aliases,baseAliases}]));

export const scenes=[
 {id:'parc',title:'Une après-midi au parc',actors:[
  ['maya','photo',8,14],['noah','cycle',24,15],['lina','paint',39,16],
  ['sam','comic',58,15],['ava','chess',73,31],['tom','chess',92,29]]},
 {id:'ecole',title:'Une fête à l’école',actors:[
  ['zoe','guitar',10,27],['tom','photo',24,25],['nora','puzzle',41,26],
  ['leo','model',59,26],['mila','comic',76,26],['alex','comic',92,26]]},
 {id:'plein-air',title:'Une journée de loisirs en plein air',actors:[
  ['eli','fish',8,23],['lina','pet',27,27],['maya','paint',39,24],
  ['mila','cycle',59,23],['sam','guitar',75,28],['nora','guitar',90,29]]}
].map(scene=>({...scene,actors:scene.actors.map(([id,action,x,y])=>({person:people[id],action:activities[action],x,y}))}));

export function question(scene,actors,level,kind){
 const names=actors.map(a=>a.person.name);
 const pronoun=kind==='voice'?'I':actors.length===2?'They':actors[0].person.pronoun==='she'?'She':'He';
 const aux=pronoun==='I'?'am':pronoun==='They'?'are':'is';
 const action=actors[0].action;
 const prompt=kind==='voice'?'What are you doing?':actors.length===2?'What are '+names.join(' and ')+' doing?':'What is '+names[0]+' doing?';
 return {scene,actors,action,level,kind,pronoun,aux,prompt,answer:pronoun+' '+aux+' '+action.ing+' '+action.object+'.'};
}

export function questions(scene,ultimate,shuffle){
 const a=shuffle(scene.actors);
 const pair=a.filter(x=>scene.actors.some(y=>x!==y&&x.action===y.action));
 const solo=a.filter(x=>!pair.includes(x));
 const [one,two,three,four]=solo;
 const plan=[
  [[one],1,'choice'],[[pair[0]],1,'choice'],[[two],1,'choice'],
  [[three],2,'voice'],[[four],2,'tiles'],[[pair[1]],2,'participle'],
  [[two],3,'write'],[[three],3,'write'],[pair,3,'write']
 ];
 if(ultimate){
  return [[one],[pair[0]],[two],pair,[three],[four],[pair[1]],[two],[one]].map((actors,i)=>
    question(scene,actors,3,i>=7?'voice':'write'));
 }
 return plan.map(([actors,level,kind])=>question(scene,actors,level,kind));
}
