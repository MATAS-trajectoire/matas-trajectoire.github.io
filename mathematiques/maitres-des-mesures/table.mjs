import {interactiveModel} from './models.mjs';
import {families,unit,decimal,convert,explanation,positions,spelling} from './conversion.mjs';
import {element as el,action,row} from '../grand-atlas/ui.mjs';
export const choice=(label,values,selected,change)=>{
 const wrap=el('label',label),select=el('select');select.setAttribute('aria-label',label);
 for(const [value,text] of values)select.add(new Option(text,value));
 select.value=selected;if(change)select.onchange=()=>change(select.value);
 wrap.append(select);return [wrap,select];
};
export function displayTable(id,cells,from,to,fields){
 const scroll=el('div',undefined,'measure-scroll');
 scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Colonnes du tableau de '+families[id].name.toLowerCase());
 const table=el('table',undefined,'measure-grid'),top=el('tr'),bottom=el('tr'),head=el('thead'),body=el('tbody');
 const family=families[id],base=family.standard[3];
 if(family.width>1){
  const groups=el('tr');
  for(let i=0;i<cells.length;){
   const rank=Math.floor(cells[i].power/family.width)*family.width;
   const size=cells.slice(i).findIndex(cell=>cell.power<rank);
   const count=size<0?cells.length-i:size;
   const symbols=family.units.filter(u=>u.power===rank).map(u=>u.symbol);
   const header=el('th',symbols.join(' / ')||'Rangs décimaux');header.colSpan=count;
   groups.append(header);i+=count;
  }
  head.append(groups);
 }
 for(const cell of cells){
  const symbol=cell.symbol||`10^${cell.power} ${base}`;
  const th=el('th',family.width>1?String(10**(cell.power-Math.floor(cell.power/family.width)*family.width)):symbol);th.scope='col';
  const isFrom=cell.power===from.power,isTo=cell.power===to.power;
  if(isFrom)th.append(el('small','Départ'));
  if(isTo)th.append(el('small','Arrivée'));
  th.classList.toggle('arrival',isTo);
  const td=el('td',undefined,cell.pad&&!fields?'position-zero':'');
  if(fields){
   const input=el('input');input.inputMode='numeric';input.maxLength=1;input.value=fields.values[cell.power]??'';
   input.disabled=fields.disabled;
   input.setAttribute('aria-label','Chiffre en '+symbol);
   input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'');fields.change(cell.power,input.value);};
   td.append(input);
  }else td.append(document.createTextNode(cell.digit||' '));
  if(isFrom||isTo){
   const mark=el('span',',',isTo?'measure-comma current':'measure-comma');mark.title=isTo?'Virgule d’arrivée':'Virgule de départ';td.append(mark);
  }
  top.append(th);bottom.append(td);
 }
 head.append(top);body.append(bottom);table.append(head,body);scroll.append(table);return scroll;
}
export function discovery(id,defaults){
 const f=families[id],root=el('div',undefined,'measure-tool');
 const input=el('input'),label=el('label','Mesure à convertir');input.inputMode='decimal';input.value=defaults.value;
 input.setAttribute('aria-label','Mesure à convertir');label.append(input);
 if(f.width>1)root.append(interactiveModel(id));
 const entries=f.units.map(u=>[u.symbol,u.symbol]);
 const [a,from]=choice('Unité de départ',entries,defaults.from,render);
 const [b,to]=choice('Unité d’arrivée',entries,defaults.to,render);
 const display=el('div'),result=el('p',undefined,'math');result.setAttribute('aria-live','polite');
 if(id==='masse')root.append(el('p','1 t = 1000 kg et 1 q = 100 kg. Les cases intermédiaires représentent des rangs décimaux.'));
 root.append(row(label,a,b),display,result);
 input.oninput=render;
 function render(){
  const value=decimal(input.value),x=unit(id,from.value),y=unit(id,to.value);
  display.replaceChildren();
  if(!value){result.textContent='Saisis un nombre positif ou nul avec une virgule ou un point.';return;}
  if(id==='pont'&&x.side===y.side){result.textContent='Choisis une unité cubique et une unité de capacité.';return;}
  const nearby=f.width>1?f.units.filter(u=>u.power>=Math.min(x.power,y.power)&&u.power<=Math.max(x.power,y.power)):f.units;
  const shown=displayTable(id,positions(value,x,y,nearby,f.width),x,y);
  display.append(shown);
  if(f.width>1){
   const all=el('details');all.append(el('summary','Voir le tableau complet'),displayTable(id,positions(value,x,y,f.units,f.width),x,y));
   display.append(all);
  }
  result.textContent=`${input.value.replace('.',',')} ${x.symbol} = ${convert(value,x,y)} ${y.symbol}. ${explanation(x,y,id==='pont'?1:f.width)}`;
 }
 render();return root;
}
function showComma(visible,d,p){
 const padLeft=Math.max(0,-p),padRight=Math.max(0,p-d.digits.length);
 const displayed='0'.repeat(padLeft)+d.digits+'0'.repeat(padRight);
 const boundary=p+padLeft;
 visible.replaceChildren();
 const digit=value=>el('span',value,'digit-position');
 if(boundary===0)visible.append(digit('0'));
 for(let i=0;i<=displayed.length;i++){
  if(i===boundary)visible.append(el('strong',',','visible-comma'));
  if(i<displayed.length)visible.append(digit(displayed[i]));
 }
 if(boundary===displayed.length)visible.append(digit('0'));
}

export function commaTool(task,run,save){
 const d=decimal(task.value),initial=d.digits.length-d.scale,root=el('div');
 const visible=el('p',undefined,'math'),selected=el('p');visible.setAttribute('aria-live','polite');
 const min=Math.min(-6,initial-6,task.point),max=Math.max(d.digits.length+6,initial+6,task.point);
 const controls=row(),select=choice('Position de la virgule',[...Array(max-min+1)].map((_,i)=>[i+min,'Position '+(i+min-initial>=0?'+':'')+(i+min-initial)]),run.point??initial,n=>move(Number(n)));
 const left=action('Vers la gauche',()=>move((run.point??initial)-1)),right=action('Vers la droite',()=>move((run.point??initial)+1));
 controls.append(left,right,select[0]);root.append(visible,selected,controls);
 function render(){
  const p=run.point??initial;
  showComma(visible,d,p);
  selected.textContent=spelling(d.digits,p)+' '+task.to+' · '+Math.abs(p-initial)+' position(s) '+(p<initial?'à gauche':p>initial?'à droite':'parcourue(s)');
  select[1].value=p;
  left.disabled=run.checked||p<=min;right.disabled=run.checked||p>=max;select[1].disabled=run.checked;
 }
 function move(p){if(run.checked||p<min||p>max)return;run.point=p;save();render();}
 render();return root;
}


export function assessmentAnswer({task,answer}){
 if(task.kind==='table'){
  const digits=answer.split(' ');
  if(digits.length!==task.cells.length||!digits.every(digit=>/^[0-9·]$/.test(digit)))return el('p','Ta réponse · '+answer);
  const from=unit(task.family,task.from),to=unit(task.family,task.to);
  const entered=task.cells.map((cell,i)=>({...cell,digit:digits[i]==='·'?'':digits[i],pad:false}));
  const result=el('div');
  result.append(el('h4','Tableau saisi'),displayTable(task.family,entered,from,to),
   el('h4','Tableau corrigé'),displayTable(task.family,task.cells,from,to));
  return result;
 }
 if(task.kind==='comma'){
  const stored=answer.match(/^Position (-?\d+)$/);
  const d=decimal(task.value),point=stored&&Number(stored[1]);
  if(!d||!stored||!Number.isSafeInteger(point)||Math.abs(point)>50)return el('p','Ta réponse · '+answer);
  const initial=d.digits.length-d.scale;
  const result=el('div');
  for(const [label,position] of [['Position choisie',point],['Position correcte',task.point]]){
   const offset=position-initial;
   const digits=el('p',undefined,'math');
   showComma(digits,d,position);
   result.append(el('h4',label),digits,el('p',offset
    ? `${Math.abs(offset)} position${Math.abs(offset)===1?'':'s'} vers la ${offset<0?'gauche':'droite'} depuis le départ.`
    : 'La virgule reste à sa position de départ.'));
  }
  return result;
 }
 return el('p','Ta réponse · '+answer);
}
