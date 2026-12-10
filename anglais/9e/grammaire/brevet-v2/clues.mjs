// Owns only the dialogue UI and its chronological entries. The mission owns its rules.
export function cluePanel({label='Mes indices',empty='Aucun indice pour le moment.',language='en'}={}){
 const entries=[];
 const button=document.createElement('button');
 button.type='button';button.className='quiet clue-toggle';
 const count=()=>{button.textContent=label+' ('+entries.length+')';};
 const dialog=document.createElement('dialog');
 dialog.className='clues';
 const title=document.createElement('h2');
 title.id='clue-panel-title';title.textContent=label;
 dialog.setAttribute('aria-labelledby',title.id);
 const list=document.createElement('ol');
 list.lang=language;
 const none=document.createElement('p');
 none.textContent=empty;
 const close=document.createElement('button');
 close.type='button';close.className='primary';close.textContent='Fermer';
 close.addEventListener('click',()=>dialog.close());
 button.addEventListener('click',()=>dialog.showModal());
 dialog.append(title,none,list,close);count();
 return {button,dialog,add(text){
  if(!text)return;
  entries.push(text);
  const item=document.createElement('li');
  item.textContent=text;
  list.append(item);none.hidden=true;count();
 }};
}
