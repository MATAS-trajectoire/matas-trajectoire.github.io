import {corpus,lookup,surface} from './corpus.mjs';
export const moves = {
  front:['Déplace le complément de phrase au début.', 'Le déplacement aide à voir sur quoi porte le groupe. Il faut le croiser avec son sens et les autres manipulations.'],
  remove:['Supprime le groupe en gras.', 'Observe la phrase restante. La suppression seule ne suffit pas à identifier une fonction.'],
  object:['Remplace le groupe en gras par un pronom.', 'Le pronom reprend le groupe. Dans ces exemples, il se place devant le verbe conjugué.'],
  frame:['Encadre le sujet pour le mettre en relief.', 'L’encadrement « C’est… qui » ou « Ce sont… qui » met ici le sujet en relief.'],
  replace:['Remplace le sujet par le pronom approprié.', 'Le pronom remplace tout le sujet et garde son rôle dans la phrase.'],
  agreement:['Mets le sujet et le verbe au pluriel.', 'Quand le sujet change de nombre, le verbe s’accorde avec le nouveau sujet.'],
};
export const cap = s=>s[0]?.toLocaleUpperCase('fr')+s.slice(1);
const low = s=>s[0]?.toLocaleLowerCase('fr')+s.slice(1);
const line = s=>cap(s.trim().replace(/[.!?]$/, ''))+'.';
const data = [];
const add=(p,type,g,answer,parts,extra={})=>data.push({id:p.id+'-'+type+'-'+g.id,p:p.id,type,g:g.id,answer,parts,...extra});

for(const p of corpus.filter(p=>p.id.startsWith('p')&&p.level===3)){
  const groups=p.groups.filter(g=>g.parent===null);
  for(const g of groups.filter(g=>g.role==='p')){
    const text=surface(p,g);
    const rest=groups.filter(x=>x!==g).map(x=>surface(p,x));
    const subject=groups.find(x=>x.role==='s');
    const current=surface(p,subject);
    const lowerRest=rest.map((s,i)=>i===0&&s===current&&/^(Le |Les |La |Une |Nous$|Je$|On$)/.test(s)?low(s):s);
    if(g===groups[0]){
      if(groups[1]?.role==='s')add(p,'remove',g,line(rest.join(' ')),groups.map(x=>surface(p,x)),{remove:groups.indexOf(g)});
    } else if(groups[0]===subject && groups.filter(x=>x.role==='p').length===1){
      add(p,'front',g,line(cap(text)+', '+lowerRest.join(' ')),[...lowerRest,cap(text)+','],{order:[groups.length-1,...rest.map((_,i)=>i)]});
      add(p,'remove',g,line(rest.join(' ')),groups.map(x=>surface(p,x)),{remove:groups.indexOf(g)});
    }
  }
}

const subjects = [
 ['1-1','Il'],['1-2','Ils'],['1-3','Elle'],['1-4','Il'],['1-5','Elle'],
 ['1-7','Ils'],['1-8','Il'],['1-9','Il'],['1-10','Elles'],['1-11','Il'],
 ['1-12','Il'],['1-14','Ils'],['1-15','Elle'],['1-17','Elle'],['1-18','Il'],
 ['1-19','Elles'],['1-23','Ils'],['1-24','Il'],['1-28','Il'],['1-30','Elles'],
];
for(const [id,pronoun] of subjects){
  const p=lookup['p'+id], g=p.groups[0], s=surface(p,g), v=surface(p,p.groups[1]);
  const plural=pronoun.endsWith('s');
  const parts=[plural?'Ce sont':'C’est',low(s),'qui',v];
  add(p,'frame',g,line(parts.join(' ')),parts,{order:[0,1,2,3]});
  add(p,'replace',g,line(pronoun+' '+v),[pronoun,pronoun==='Elle'?'Elles':pronoun==='Elles'?'Elle':pronoun==='Il'?'Ils':'Il',v],{order:[0,2]});
}
const objects = [
 ['2-1','Léa les regarde'],['2-2','Malo lui téléphone'],['2-3','Noah le range'],
 ['2-4','Le groupe en discute'],['2-5','La gardienne l’attrape'],['2-6','Nora lui écrit'],
 ['2-7','Le jardinier les arrose'],['2-8','Lina leur répond'],['2-9','Le public les attend'],
 ['2-10','Le club en manque'],['2-14','Léo le choisit'],['2-15','La randonneuse en rêve'],
 ['2-17','Sam les prépare'],['2-18','Les joueurs en parlent'],['2-19','Le technicien la répare'],
 ['2-25','Le petit chien le poursuit'],['2-26','Le chat l’observe']
];
for(const [id,answer] of objects){
  const p=lookup['p'+id],g=p.groups.find(g=>['d','i'].includes(g.role));
  add(p,'object',g,line(answer),[]);
}
for(const [id,answer] of [['1-1','Les jeunes cyclistes roulent'],['1-4','Les bus redémarrent'],['1-5','Des vitres tremblent'],['1-8','Les téléphones vibrent'],['1-24','Les vieux planchers craquent']]){
  const p=lookup['p'+id];
  add(p,'agreement',p.groups[0],line(answer),[]);
}
export const transformations = data;
