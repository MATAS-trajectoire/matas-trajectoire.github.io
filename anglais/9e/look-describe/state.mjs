import {shuffle} from '../grammaire/club-v2/state.mjs';
export {shuffle};
export const key='scool:look-describe:free-time:1';
export function load(storage){
 try{
  const data=JSON.parse(storage.getItem(key));
  if(data?.pending&&Number.isInteger(data.completed))return data;
 }catch{}
 return {pending:{},completed:0,ultimate:0,last:null,training:null};
}
export function save(storage,state){try{storage.setItem(key,JSON.stringify(state));}catch{}}
