import {camPairs} from './bank.mjs?v=3';

const verbStems={porte:'port',marche:'march',livre:'livr',coupe:'coup',guide:'guid',note:'not',trace:'traç',réserve:'réserv',vide:'vid',ferme:'ferm',court:'cour'};
const adverbEquivalents={dur:['intensément','avec énergie','avec intensité'],fort:['à voix haute','avec force','à pleine voix'],juste:['avec justesse','avec précision','avec précision'],bas:['à voix basse','à basse altitude','à voix basse'],bien:['correctement','clairement','avec justesse']};
const swap=(sentence,word,replacement)=>sentence.replace(new RegExp('(?<![\\p{L}])'+word+'(?![\\p{L}])','iu'),replacement);
function make(pair){
 const {word,lines,classes}=pair, [line,second]=lines;
 if(classes[0]==='v'){
  const subject=line.split(' ')[0];
  const stem=verbStems[word], ending=subject==='Je'?'ais':'ait',other=ending==='ais'?'ait':'ais';
  const answer=swap(line,word,stem+ending);
  return {line,answer,options:[answer,swap(line,word,stem+other),line],
   prompt:'Quelle phrase est à l’imparfait et garde le même sujet ?',
   explanation:line+' → '+answer+' Le changement de temps permet de repérer le verbe.',focus:'v'};
 }
 if(classes[0]==='d'){
  const expected={le:'Ce',la:'Cette',les:'Ces'}[word], answer=swap(line,word,expected);
  const pronoun={le:'Il',la:'Elle',les:'Ils'}[word];
  return {line,answer,options:[answer,swap(line,word,pronoun),swap(line,word,'Très'),swap(line,word,'Dans')],
   prompt:'Quel remplacement garde un déterminant devant le nom ?',
   explanation:line+' → '+answer+' « '+expected+' » accompagne le nom, comme « '+word+' ».',focus:'d'};
 }
 if(word==='en'){
  const tail=second.includes('parle')?'de son voyage':second.includes('revient')?'de Paris':'de ce voyage';
  const expanded=second.includes('parle')?'Elle parle '+tail+'.':second.includes('revient')?'Il revient '+tail+'.':'Elle apprend beaucoup '+tail+'.';
  return {line:second,answer:tail,options:[tail,tail.replace(/^de /,'à '),tail.replace(/^de /,'')],
   prompt:'Quel groupe de mots « en » peut-il reprendre ici ?',
   explanation:expanded+' → '+second+' « En » reprend un groupe introduit par « de ».',focus:'p'};
 }
 const index=Number(pair.id.split('-').at(-1));
 const equivalent=adverbEquivalents[word][index];
 const answer=swap(line,word,equivalent);
 const opposite={dur:'sans effort',fort:'faiblement',juste:'approximativement',bas:'plus haut',bien:'mal'}[word];
 return {line,answer,options:[answer,swap(line,word,opposite),swap(line,word,'souvent')],
  prompt:'Quelle reformulation conserve l’action et la manière de la faire ?',
  explanation:line+' → '+answer+' Le remplacement garde une précision sur l’action.',focus:'b'};
}
export const manipulations=Object.fromEntries(camPairs.map(p=>[p.id,make(p)]));
export function contextualClass(pair,i){
 const word=pair.word,c=pair.classes[i];
 if(word==='en'){
  if(i===1)return '« En » est un pronom. Il peut reprendre un groupe introduit par « de ».';
  return '« En » est une préposition. Il introduit « '+pair.lines[i].match(/en [^.!?]+/i)?.[0]+' ».';
 }
 if(c==='v')return '« '+word+' » est un verbe. Tu peux modifier son temps.';
 if(c==='n')return '« '+word+' » est un nom. Observe le déterminant qui l’accompagne dans la phrase.';
 if(c==='d')return '« '+word+' » accompagne le nom. Il occupe la place du déterminant.';
 if(c==='p')return '« '+word+' » est un pronom. Il reprend le nom ou le groupe de mots dont on parle.';
 if(c==='b')return '« '+word+' » est un adverbe. Il précise la manière de réaliser l’action.';
 return '« '+word+' » est un adjectif. Il apporte une précision sur le nom et peut s’accorder avec lui.';
}
