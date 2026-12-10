import {keys,candidates,shuffle,uniqueItems,classify,classHelp} from './engine.mjs?v=3';
import {stepsFor,camManipulation} from './stages.mjs?v=3';

export function practice(problem,phase,exclude=[]){
 const types={accord:'reparateur',construction:'laboratoire',manipulation:'cameleon',intrus:'intrus',sélection:'chasseur'};
 const mode=types[problem.type]??'tri';
 const target=problem.c??(mode==='chasseur'?problem.found:null);
 const list=candidates(mode,6,target?[target]:[],{ultimate:true,diagnostic:mode==='tri'});
 const related=t=>problem.type==='manipulation'?camManipulation(t).problem().c===target:
  problem.type==='accord'&&problem.detail&&problem.detail!=='repérage'?
   (t.entry.instruction??(t.entry.transform?'nombre':''))===problem.detail:true;
 const near=list.filter(related);
 const pool=near.length?near:list;
 let t=uniqueItems(pool.filter(t=>t.id!==problem.at&&!exclude.includes(t.id)),1)[0];
 if(!t)t=uniqueItems(pool.filter(t=>t.id!==problem.at),1)[0];
 if(!t)return {t:null,phase};
 const origin=t.id;
 if(mode==='tri'&&problem.found&&keys.includes(problem.found)){
  const distract=[target,problem.found,...keys.filter(x=>x!==target&&x!==problem.found)];
  t=classify(t.items,shuffle([...new Set(distract)].slice(0,3)));
 }
 if(mode==='cameleon')t=camManipulation(t);
 if(mode==='intrus')t=stepsFor(t,false)[0];
 const explanations={
  reparateur:t.entry?.rule,laboratoire:'Place les groupes comme demandé et relis les accords.',
  cameleon:'Observe comment un changement de temps, un remplacement ou un déplacement modifie la phrase.',
  intrus:'Compare la classe des quatre mots dans leur contexte.'
 };
 return {t,origin,explanation:explanations[mode]??classHelp(target),phase};
}
