import {scenarios,steps,places} from './scenarios.mjs';
import {assess,rules} from './check.mjs';

const mini=[
 ['Maya','I left it next to the computers and keyboards.','computers',['computers','lab','reception']],
 ['Eli','I put it next to a microscope.','lab',['lab','workshop','storage']],
 ['Noah','I left it by the bell on the desk.','reception',['reception','computers','lab']]
];
export function practice(code,origin,attempt,phase,stage=3){
 const s=scenarios[(origin+1+(attempt*2+phase)%3)%scenarios.length];
 const t=steps(s)[{past:0,base:stage===2?2:3,order:3,auxiliary:stage===2?2:3,word:3,words:stage===2?2:3,meaning:4}[code]];
 if(code==='meaning'){
  const [person,quote,answer,options]=mini[(attempt+phase)%mini.length];
  return {t:{...t,who:{name:person,id:person.toLowerCase()},prompt:'Lis le témoignage et choisis le lieu.',model:places[answer].label,options,dialogue:quote},
   explanation:rules[code][1],check:value=>value===places[answer].label};
 }
 const wrong={
  past:t.model.replace(' '+t.past+' ',' '+t.base+' '),
  base:t.model.replace(t.kind==='negative'?"didn't "+t.base:'did you '+t.base,t.kind==='negative'?"didn't "+t.past:'did you '+t.past),
  order:t.model.replace(' did you ',' you did '),
  auxiliary:t.model.replace(t.kind==='negative'?"didn't":' did ',t.kind==='negative'?"doesn't":' does '),
  word:t.model.replace(/^\w+/,t.word==='Where'?'When':'Where'),
  words:t.model.replace(s.object,'the pencil')
 };
 return {t,explanation:rules[code][1],options:[t.model,wrong[code]],check:value=>assess(t,value).ok};
}
