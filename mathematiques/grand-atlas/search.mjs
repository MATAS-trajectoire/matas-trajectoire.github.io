import {mesureId,unitMatches} from './mesure-fiches.mjs';
import {available} from './catalog.mjs';
const normal=x=>String(x).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const ignored=new Set('un une des les la le de du d au aux avec a et en pour sur je faire comment'.split(' '));
const words=x=>normal(x).split(' ').filter(w=>w&&!ignored.has(w));
export function search(query){
 const source=String(query??'').trim();
 if(!source)return available;
 const fractionSum=/(?<![\d/])\d+\s*\/\s*[1-9]\d*\s*\+\s*[+−-]?\s*\d+\s*\/\s*[1-9]\d*(?![\d/])/.test(source);
 const fractionAddition=fractionSum||(normal(source).includes('additionner')&&(source.match(/\d+\s*\/\s*[1-9]\d*/g)?.length??0)>=2);
 const tokens=words(source).filter(token=>/[a-z]/.test(token));
 return available.map(item=>{
  const name=words(item.title), phrases=words(item.words), all=new Set([...name,...phrases]);
  const score=tokens.reduce((score,t)=>score+(name.includes(t)?4:all.has(t)?2:[...all].some(w=>t.length>=4&&w.startsWith(t))?1:0),0);
  return {item,score:score+(mesureId(item.id)?40*unitMatches(source,mesureId(item.id)):0)+(fractionAddition&&item.id==='fractions'?100:0)};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).map(x=>x.item);
}
