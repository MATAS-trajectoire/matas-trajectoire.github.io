const paths={
 route:'M3 6h4l3 6h4l3 6h4 M18 15l3 3-3 3 M3 6l3-3',
 clipboard:'M9 4h6v4H9z M9 6H5v15h14V6h-4 M8 12h8 M8 16h6',
 chart:'M4 4v16h16 M8 16v-4 M12 16V8 M16 16v-6',
 book:'M3 5h6a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H3z M21 5h-6a3 3 0 0 0-3 3v12a3 3 0 0 1 3-3h6z',
 target:'M12 3a9 9 0 1 0 9 9 M12 7a5 5 0 1 0 5 5 M12 12l8-8 M16 4h4v4',
 cup:'M8 4h8v5a4 4 0 0 1-8 0z M8 6H5v2a4 4 0 0 0 4 4 M16 6h3v2a4 4 0 0 1-4 4 M12 13v5 M8 20h8',
 reload:'M20 8a8 8 0 1 0 0 8 M20 3v5h-5',
 grid:'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
 rocket:'M8 16l-4 4 M7 12l-3 1 1-4 4-1 M12 17l-1 3 4-1 1-4 M8 16c-1-5 5-12 12-12 0 7-7 13-12 12z M14 10h.01',
 play:'M8 5l12 7-12 7z',
 arrow:'M4 12h15 M14 7l5 5-5 5'
};
export function icon(name){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','ui-icon');svg.setAttribute('fill','none');
 svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.75');
 svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 const p=document.createElementNS(ns,'path');p.setAttribute('d',paths[name]);svg.append(p);return svg;
}
export function actionCard(label,description,name,action,{style='',wide=false,disabled=false}={}){
 const button=document.createElement('button');
 button.type='button';button.className='action-card '+style+(wide?' wide':'');
 button.disabled=disabled;
 const content=document.createElement('span');
 const title=document.createElement('strong');title.textContent=label;content.append(title);
 if(description){const small=document.createElement('small');small.textContent=description;content.append(small);}
 button.append(icon(name),content);
 if(wide)button.append(icon('arrow'));
 button.addEventListener('click',action);
 return button;
}
