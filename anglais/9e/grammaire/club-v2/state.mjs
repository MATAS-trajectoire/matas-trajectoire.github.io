const key='scool:club-mystere-v2:1';
export function read(storage){
 try{
  const value=JSON.parse(storage.getItem(key));
  if(value?.pending&&value?.resolved&&Array.isArray(value.deck))return value;
 }catch{}
 return {pending:{},resolved:{},missions:0,ultimate:0,deck:[],last:null};
}
export function save(storage,state){try{storage.setItem(key,JSON.stringify(state));}catch{}}
export function shuffle(items){
 const a=[...items];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function nextCase(state,count){
 if(!state.deck.length){
  state.deck=shuffle(Array.from({length:count},(_,i)=>i));
  if(state.deck.at(-1)===state.last&&count>1)state.deck.unshift(state.deck.pop());
 }
 state.last=state.deck.pop();
 return state.last;
}
export function record(state,code,index){
 if(!code)return;
 state.pending[code]={index};
 delete state.resolved[code];
}
export function resolve(state,code){
 delete state.pending[code];
 state.resolved[code]=true;
}
