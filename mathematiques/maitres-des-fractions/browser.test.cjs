const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const url=process.env.TEST_URL??'http://127.0.0.1:8794/mathematiques/maitres-des-fractions/';
const key='scool:maitres-des-fractions:1',act=(p,id)=>p.locator('[data-action="'+id+'"]');
const state=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const profile=async p=>{const s=await state(p);return s.profiles.find(x=>x.id===s.active);};
const run=async p=>(await profile(p)).run;
const task=r=>r.tasks[r.index].steps[0];
const submit=p=>act(p,'validate').click();
const next=p=>act(p,'next').click();
const button=(p,id,n)=>act(p,id).filter({hasText:n}).first();
const item=(p,id,i)=>p.locator('[data-action="'+id+'"][data-value="'+i+'"]');
async function layout(p){
 for(const width of [360,390,768,1024,1440]){
  await p.setViewportSize({width,height:870});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Débordement à '+width);
 }
}
async function answer(p,wrong=false){
 const m=await import('./rationnels.mjs');
 const r=await run(p),q=task(r);
 if(q.kind==='choice'){
  await act(p,'one').nth(q.choices.findIndex(x=>wrong?x!==q.answer:x===q.answer)).click();
  return;
 }
 if(q.kind==='paint'){
  if(q.cut&&!r.draft.answer.cut)await item(p,'cut',q.fig.d).click();
  const intended=Array.from({length:q.answer},(_,i)=>i);
  for(const i of new Set([...(await run(p)).draft.answer.picked,...intended])){
   if((await run(p)).draft.answer.picked.includes(i)!==intended.includes(i))await item(p,'paint',i).click();
  }
 }else if(q.kind==='plot')await item(p,'plot',q.answer).click();
 else if(q.kind==='multi'||q.kind==='order'){
  for(const x of q.answer)await act(p,'select').nth(q.choices.indexOf(x)).click();
 }else if(q.kind==='simplify'){
  let current=r.draft.answer.current;
  while(Number(m.pgdc(...current))>1){
   const g=Number(m.pgdc(...current));
   await item(p,'divisor',g).click();
   if(q.semi){
    await p.locator('[data-field=simplen]').fill(String(current[0]/g));
    await p.locator('[data-field=simpled]').fill(String(current[1]/g));
    await act(p,'apply-factor').click();
   }
   current=(await run(p)).draft.answer.current;
  }
 }else if(q.kind==='convert'){
  for(const [i,f] of q.fields.entries())await p.locator('[data-field="'+i+'"]').fill(f.expected);
 }else if(q.kind==='stages'){
  const answers=[q.common,q.a[0]*q.common/q.a[1],q.b[0]*q.common/q.b[1],m.fraction(q.answer)];
  for(let i=0;i<4;i++)if(!(await run(p)).draft.locked[i])await p.locator('[data-field="'+i+'"]').fill(String(wrong&&i===2?777:answers[i]));
 }else if(q.kind==='stack'){
  for(let i=0;i<2;i++)await p.locator('[data-field="'+i+'"]').fill(String(q.answer[i]));
 }else{
  const value=q.form==='integer'?String(q.answer[0]):q.form==='decimal'?m.decimal(q.answer).text:
   q.form==='percent'?m.decimal(m.calculate('×',q.answer,[100,1])).text+' %':m.fraction(q.answer);
  await p.locator('[data-field=answer]').fill(wrong?'98763':value);
 }
 await submit(p);
}
async function finish(p){
 for(let i=0;i<30;i++){
  if((await run(p)).complete)return;
  if(!await act(p,'next').count())await answer(p);
  await next(p);
 }
 throw Error('Bilan non atteint');
}
async function create(p,name){
 await act(p,'profiles').click();await p.locator('[name=name]').fill(name);await p.locator('#new-profile button').click();
}
async function open(p,name,level){
 await p.locator('[data-start="'+name+'"]').click();await act(p,'level').nth(level-1).click();
 if(name==='cameleon')await p.selectOption('[data-config=size]','10');
 await act(p,'begin').click();
}
async function resume(p){await p.reload();await act(p,'resume').click();}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await b.newContext({acceptDownloads:true}),p=await context.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('../../',url).href);await p.selectOption('#subject','Mathématiques');
 await p.getByRole('link',{name:/Jouer aux Maîtres des fractions/}).click();
 await create(p,'Recette fractions');await layout(p);
 await p.waitForFunction(()=>[...document.querySelectorAll('.activity img')].filter(i=>i.complete&&i.naturalWidth).length===10);
 for(const [name,level] of [['oeil',1],['peintre',6],['cameleon',5],['amplifier',4],['irreductible',2],
  ['comparer',5],['addition',5],['multiplier',7],['diviser',7],['vie',8]]){
  await open(p,name,level);
  await layout(p);
  if(name==='oeil'){
   await answer(p,true);await resume(p);assert.equal((await run(p)).draft.attempts,1);
   await answer(p,true);assert.equal((await run(p)).draft.attempts,2);assert.equal(await act(p,'one').first().isDisabled(),true);
  }
  if(name==='peintre'){
   const q=task(await run(p));
   if(q.cut)await item(p,'cut',q.fig.d).click();
   await act(p,'paint').first().click();
   const prior=(await run(p)).draft.answer;
   await resume(p);assert.deepEqual((await run(p)).draft.answer,prior);
  }
  if(name==='irreductible'){
   const m=await import('./rationnels.mjs');
   const q=task(await run(p)),g=[2,3].find(d=>q.original.every(x=>x%d===0));
   await item(p,'divisor',g).click();
   await p.locator('[data-field=simplen]').fill(String(q.original[0]/g));await p.locator('[data-field=simpled]').fill(String(q.original[1]/g));
   await act(p,'apply-factor').click();
   const prior=(await run(p)).draft.answer;
   await resume(p);assert.deepEqual((await run(p)).draft.answer,prior);
  }
  if(name==='addition'){
   for(let i=0;i<5;i++){
    const r=await run(p);
    if(task(r).kind==='stages'){
     await answer(p,true);assert.deepEqual((await run(p)).draft.locked,[true,true,false,true]);
     await resume(p);assert.equal(await p.locator('[data-field="0"]').getAttribute('readonly'),'');
     assert.equal(await p.locator('[data-field="2"]').inputValue(),'777');
     break;
    }
    await answer(p);await next(p);
   }
  }
  if(name==='vie'){
   await p.locator('[data-field=answer]').fill('Brouillon');await resume(p);
   assert.equal(await p.locator('[data-field=answer]').inputValue(),'Brouillon');
  }
  await finish(p);assert.match(await p.locator('h1').innerText(),/Session terminée/);await layout(p);
  await act(p,'menu').click();console.log(name+' · série et bilan aux cinq largeurs');
 }
 await act(p,'review').click();await act(p,'review-pick').first().click();await act(p,'review-begin').click();
 assert.match(await p.locator('h1').innerText(),/Je m’entraîne/);
 for(let i=0;i<2;i++){await answer(p);await next(p);}
 await resume(p);assert.match(await p.locator('h1').innerText(),/Je vérifie/);assert.equal(await p.locator('#help').count(),0);
 const before=Object.keys((await profile(p)).pending).length;await finish(p);
 assert.equal(Object.keys((await profile(p)).pending).length,before-1);await act(p,'menu').click();
 await act(p,'ultime').click();await p.selectOption('[data-config=activity]','oeil');await act(p,'level').first().click();await act(p,'begin').click();
 await answer(p,true);assert.equal(await p.locator('#help').count(),0);assert.equal((await p.locator('[role=status]').innerText()).trim(),'Réponse enregistrée.');
 await act(p,'leave').click();assert.equal(await act(p,'memo').count(),0);await act(p,'resume').click();await finish(p);await act(p,'menu').click();
 await act(p,'parcours').click();assert.equal(await p.locator('[data-config=activity]').count(),0);await act(p,'begin').click();await finish(p);
 assert.equal((await profile(p)).level,2);await act(p,'menu').click();
 await act(p,'diagnostic').click();assert.equal((await run(p)).tasks.length,24);await act(p,'unknown').click();
 assert.equal((await run(p)).results[0].status,'unknown');await act(p,'leave').click();
 const saved=await run(p);await act(p,'profiles').click();const request=p.waitForEvent('download');await act(p,'export-all').click();
 const file=await (await request).path();
 const other=await b.newContext(),target=await other.newPage();await target.goto(url);
 await act(target,'profiles').click();await target.locator('#import').setInputFiles({name:'recette.json',mimeType:'application/json',buffer:fs.readFileSync(file)});
 await target.getByRole('status').waitFor();assert.deepEqual(await run(target),saved);
 await target.locator('[name=name]').fill('Autre profil');await target.locator('#new-profile button').click();assert.equal(await run(target),null);
 await act(target,'profiles').click();await button(target,'profile','Recette fractions').click();assert.deepEqual(await run(target),saved);
 await act(p,'menu').click();await act(p,'progress').click();
 assert.ok(await p.getByText('Reconnaissance visuelle',{exact:true}).count()===0);
 assert.ok(await p.getByText('Lecture d’une représentation',{exact:true}).count()===1);
 assert.ok(await p.getByText('Construction d’une représentation',{exact:true}).count()===1);
 assert.deepEqual(errors,[]);
 console.log('Reprises, limites de tentatives, étapes verrouillées, remédiation, Mode ultime, parcours, diagnostic et import vérifiés.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
