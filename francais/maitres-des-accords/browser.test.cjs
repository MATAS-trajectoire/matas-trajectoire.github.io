const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const base=process.env.TEST_URL??'http://127.0.0.1:8784/francais/maitres-des-accords/';
const key='scool:maitres-des-accords:1';
const act=(p,id)=>p.locator('[data-action="'+id+'"]');
const state=(p)=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const active=async p=>{const d=await state(p);return d.profiles.find(x=>x.id===d.active);};
const task=r=>r.tasks[r.index].steps[r.step];
async function answer(p,wrong=false){
 const r=(await active(p)).run,q=task(r);
 if(q.kind==='single'){
  const index=q.options.findIndex(([id])=>wrong?id!==q.answer:id===q.answer);
  await act(p,'one').nth(index).click();
  return;
 }
 if(q.kind==='select'){
  if(!q.answer.length&&!wrong)await act(p,'none').click();
  else{
   const ids=wrong?[q.options.find(([id])=>!q.answer.includes(id))[0]]:q.answer;
   const held=Array.isArray(r.draft.answer)?r.draft.answer:[];
   for(const id of new Set([...ids,...held]))if(ids.includes(id)!==held.includes(id)){
    await act(p,'token').nth(q.options.findIndex(([x])=>x===id)).click();
   }
  }
 }else if(q.kind==='fields'){
  for(const [i,id] of q.ids.entries())await p.locator('[data-field="'+i+'"]').fill(wrong?'Essai':q.t.b[id]);
 }else await p.locator('[data-field="answer"]').fill(wrong?'Une autre réponse':q.answer);
 await act(p,'validate').click();
}
async function finish(p){
 for(let i=0;i<100;i++){
  if((await active(p)).run.complete)return;
  if(!await act(p,'next').count())await answer(p);
  await act(p,'next').click();
 }
 throw Error('Le bilan n’a pas été atteint.');
}
async function layout(p){
 for(const width of [360,390,768,1024,1440]){
  await p.setViewportSize({width,height:860});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Débordement à '+width);
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await browser.newContext({acceptDownloads:true});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',error=>errors.push(error.message));
 await p.goto(new URL('../../',base).href);
 await p.selectOption('#subject','Français');
 await p.getByRole('link',{name:/Jouer aux Maîtres des accords/}).click();
 await act(p,'profiles').click();await p.locator('[name=name]').fill('Recette');await p.locator('#new-profile button').click();
 await layout(p);
 assert.equal(await p.locator('.activity img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth>0).length),6);
 for(const name of ['domino','metamorphe','reparateur','chaines','piege','grande']){
  await p.locator('[data-start="'+name+'"]').click();
  await act(p,'level').nth(name==='chaines'?2:name==='piege'?4:3).click();
  if(name==='chaines')await p.selectOption('[data-config=skill]','verbe');
  await act(p,'begin').click();
  await layout(p);
  if(name==='domino'){
   await act(p,'token').first().click();
   const before=(await active(p)).run.draft;
   await p.reload();await act(p,'resume').click();assert.deepEqual((await active(p)).run.draft,before);
   await act(p,'undo').click();
   await answer(p,true);
   await p.reload();await act(p,'resume').click();assert.equal((await active(p)).run.draft.attempts,1);
  }
  if(name==='chaines'){
   const r=(await active(p)).run;
   if(task(r).kind==='single'){await answer(p);await act(p,'next').click();}
   const q=task((await active(p)).run);
   if(q.kind==='select'){
    await act(p,'token').nth(0).click();await act(p,'token').nth(1).click();
    const before=(await active(p)).run.draft;
    await p.reload();await act(p,'resume').click();
    assert.deepEqual((await active(p)).run.draft,before);
    assert.ok(await p.getByText('Tes liens').count());
    await act(p,'clear').click();
   }
  }
  if(name==='grande'){
   await p.locator('textarea').fill('Brouillon conservé');
   await p.reload();await act(p,'resume').click();
   assert.equal(await p.locator('textarea').inputValue(),'Brouillon conservé');
  }
  await finish(p);assert.match(await p.locator('h1').innerText(),/Session terminée/);await layout(p);
  await act(p,'menu').click();console.log(name+' · exercice et bilan aux cinq largeurs');
 }
 await act(p,'review').click();await act(p,'review-pick').first().click();
 assert.match(await p.locator('h1').innerText(),/Je comprends/);
 await act(p,'review-begin').click();
 for(let i=0;i<2;i++){await answer(p);await act(p,'next').click();}
 await p.reload();await act(p,'resume').click();assert.match(await p.locator('h1').innerText(),/Je vérifie/);
 assert.equal(await p.locator('#help').count(),0);
 const count=Object.keys((await active(p)).pending).length;
 await finish(p);assert.equal(Object.keys((await active(p)).pending).length,count-1);
 await act(p,'menu').click();await act(p,'ultime').click();
 await p.selectOption('[data-config=activity]','grande');await act(p,'level').nth(2).click();await act(p,'begin').click();
 await answer(p,true);
 assert.equal(await p.locator('#help').count(),0);
 assert.equal((await p.locator('[role=status]').innerText()).trim(),'Réponse enregistrée.');
 await act(p,'leave').click();assert.equal(await act(p,'memo').count(),0);
 await act(p,'resume').click();await finish(p);assert.match(await p.locator('h1').innerText(),/Épreuve terminée/);
 await act(p,'menu').click();await act(p,'parcours').click();assert.equal(await p.locator('[data-config=skill]').count(),0);
 await act(p,'begin').click();await finish(p);
 assert.equal((await active(p)).level,2);
 await act(p,'menu').click();await act(p,'diagnostic').click();
 assert.equal((await active(p)).run.tasks.length,22);await answer(p);await act(p,'leave').click();
 const saved=(await active(p)).run;
 await act(p,'profiles').click();
 const downloadable=p.waitForEvent('download');await act(p,'export-all').click();
 const file=await (await downloadable).path();
 const other=await browser.newContext();const imported=await other.newPage();
 await imported.goto(base);await act(imported,'profiles').click();
 await imported.locator('#import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:fs.readFileSync(file)});
 await imported.getByRole('status').waitFor();
 assert.deepEqual((await active(imported)).run,saved);
 await imported.locator('[name=name]').fill('Autre profil');await imported.locator('#new-profile button').click();
 assert.equal((await active(imported)).run,null);
 await act(imported,'profiles').click();await act(imported,'profile').first().click();
 assert.deepEqual((await active(imported)).run,saved);
 assert.deepEqual(errors,[]);
 console.log('Reprises, tentative, remédiation, Mode ultime, parcours, diagnostic et transfert entre profils vérifiés.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
