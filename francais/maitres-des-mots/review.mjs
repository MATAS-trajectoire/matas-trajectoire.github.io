import {keys,candidates,shuffle,uniqueItems,classify,classHelp} from './engine.mjs';

export function practice(problem,phase,exclude=[]){
 let mode='tri';
 if(problem.type==='accord')mode='reparateur';
 if(problem.type==='construction')mode='laboratoire';
 if(problem.type==='manipulation')mode='cameleon';
 if(problem.type==='intrus')mode='intrus';
 const list=candidates(mode,6,[problem.c],{ultimate:true,diagnostic:mode==='tri'}).filter(t=>t.id!==problem.at&&!exclude.includes(t.id));
 let t=uniqueItems(list,1)[0];
 if(!t)t=uniqueItems(candidates(mode,6,[problem.c],{ultimate:true,diagnostic:true}).filter(t=>t.id!==problem.at),1)[0];
 if(mode==='tri'&&problem.found&&keys.includes(problem.found)){
  const distract=[problem.c,problem.found,...keys.filter(x=>x!==problem.c&&x!==problem.found)];
  t=classify(t.items,shuffle([...new Set(distract)].slice(0,3)));
 }
 return {t,explanation:mode==='reparateur'?t.entry.rule:mode==='laboratoire'?'Place les groupes comme demandé et relis les accords.':classHelp(problem.c),phase};
}
