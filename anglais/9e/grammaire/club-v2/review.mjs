import {cases,task} from './content.mjs';
import {assess,explain} from './check.mjs';

export function practice(code,original,attempt,phase){
 const source=cases[(original+1+attempt*2+phase)%cases.length];
 const index={agreement:0,aux:2,order:2,base:2,ing:4,like:4,words:4,meaning:3}[code];
 const t=task(source,index);
 const subject=source.partner?'they':source.pronoun;
 const activity=t.club.activities[0];
 const originalModel=t.model;
 let distractor;
 if(code==='agreement')distractor=source.person.name+' '+t.club.base+' '+t.club.object;
 if(code==='aux')distractor=originalModel.replace(/^(Do|Does) /,m=>m==='Do '?'Does ':'Do ');
 if(code==='order')distractor=originalModel.replace(/^(Do|Does) (.+) like /,'$2 $1 like ');
 if(code==='base')distractor=originalModel.replace(' like ',' likes ');
 if(code==='ing')distractor=subject+' '+(source.partner?'like':'likes')+' '+t.club.base+' '+t.club.object;
 if(code==='like')distractor=originalModel.replace(/\blikes?\b/,m=>m==='like'?'likes':'like');
 if(code==='words')distractor=subject+' '+(source.partner?'like':'likes')+' '+source.other.activities[0];
 return {t,explanation:explain[code],options:index===3?source.clubs.map(x=>x.label):[t.model,distractor],
    check:value=>assess(t,value)};
}
