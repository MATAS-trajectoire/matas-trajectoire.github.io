export const motto = 'Parce que progresser, c’est cool !';
export const image = key => 'club-v2-images/'+key+'.webp';
export const clubs = [
  ['film','Film Club','faire des vidéos','fait des vidéos','make','makes','videos',['making videos','making films','shooting videos']],
  ['drama','Drama Club','jouer la comédie','joue la comédie','act','acts','on stage',['acting','acting on stage','performing on stage']],
  ['photography','Photography Club','prendre des photos','prend des photos','take','takes','photos',['taking photos','taking pictures','taking photographs']],
  ['music','Music Club','jouer de la musique','joue de la musique','play','plays','music',['playing music','making music']],
  ['art','Art Club','dessiner des BD','dessine des BD','draw','draws','comics',['drawing comics','drawing comic books']],
  ['chess','Chess Club','jouer aux échecs','joue aux échecs','play','plays','chess',['playing chess']]
].map(([id,label,fr,habit,base,third,object,activities])=>({id,label,fr,habit,base,third,object,activities}));
const people=[
 ['Maya','she',0],['Noah','he',1],['Lina','she',2],['Sam','he',3],['Ava','she',4],['Eli','he',5],
 ['Zoé','she',0],['Tom','he',1],['Nora','she',2],['Leo','he',3],['Mila','she',4],['Alex','he',5]
].map(([name,pronoun,club])=>({name,pronoun,club,id:name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()}));
export const cases=people.map((person,i)=>{
 const partner=i>=6?people[i-6]:null, target=clubs[person.club], other=clubs[(person.club+1+i%2)%6];
 return {person,partner,target,other,clubs:[target,other,clubs[(person.club+3)%6]],
   pronoun:partner?'they':person.pronoun, names:partner?person.name+' et '+partner.name:person.name};
});
export const cap=s=>s[0].toUpperCase()+s.slice(1);
export function question(c,club){
 const who=c.partner?c.person.name+' and '+c.partner.name:c.person.name;
 return (c.partner?'Do':'Does')+' '+who+' like '+club.activities[0]+'?';
}
export function reply(c,positive){
 const p=c.pronoun, duo=!!c.partner;
 return positive?'Yes, '+p+(duo?' do. ':' does. ')+cap(p)+(duo?' like ':' likes ')+c.target.activities[0]+'.':
   'No, '+p+(duo?" don’t. ":" doesn’t. ")+cap(p)+(duo?" aren’t ":" isn’t ")+'in the '+c.other.label+'.';
}
export const titles=['Découvre le loisir','Interroge l’accueil','Vérifie le loisir','Trouve le club','Rédige ta conclusion'];
export const skills=['Présent simple','Questions avec do et does','Compréhension d’indices en anglais','Structure like + -ing'];
export function task(c,i,chosen=c.target){
 const club=i===1?c.other:i===4?chosen:c.target;
 const subject=c.names+(c.partner?' aiment ':' aime ');
 const prompts=['Choisis la phrase correcte en anglais.','Demande si '+subject+club.fr+'.','Écris la question en anglais. Demande si '+subject+club.fr+'.','Quel club vas-tu recommander à '+c.names+' ?', 'Écris en anglais que '+subject+club.fr+'.'];
 return {c,i,club,prompt:prompts[i], model:i===0?c.person.name+' '+club.third+' '+club.object+'.':i===3?club.label:i===4?cap(c.pronoun)+(c.partner?' like ':' likes ')+club.activities[0]+'.':question(c,club)};
}
