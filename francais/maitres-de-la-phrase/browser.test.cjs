const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.TEST_URL??'http://127.0.0.1:8765/francais/maitres-de-la-phrase/';
const key='scool:maitres-de-la-phrase:1';
const state=page=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const active=async page=>{const data=await state(page);return data.profiles.find(p=>p.id===data.active);};
const act=(page,id)=>page.locator('[data-action="'+id+'"]');
const choice=(page,text)=>page.locator('.tokens').getByRole('button',{name:String(text),exact:true}).first();
async function answer(page,wrong=false){
 const r=(await active(page)).run,q=r.tasks[r.index].steps[r.step];
 if(q.kind==='single'){
  const option=q.options.find(([id])=>wrong?id!==q.answer:id===q.answer);
  await choice(page,option[1]).click();
 }else if(q.kind==='manual'||q.kind==='write'){
  await page.locator('textarea').fill(wrong?'Autre réponse':q.answer?.[0]??'Le chien joue.');
  await act(page,'validate').click();
 }else{
  for(const id of wrong?[q.options.find(([id])=>!q.answer.includes(id))?.[0]??q.options[0][0]]:q.answer){
   await choice(page,q.options.find(([k])=>k===id)[1]).click();
  }
  await act(page,'validate').click();
 }
}
async function finish(page){
 for(let i=0;i<60;i++){
  if((await active(page)).run.complete)return;
  if(!await act(page,'next').count())await answer(page);
  await act(page,'next').click();
 }
 throw Error('La série ne se termine pas.');
}
async function layout(page,width){
 await page.setViewportSize({width,height:850});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Débordement à '+width);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']});
 const context=await browser.newContext({acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(base);
 await act(page,'profiles').click();
 await page.locator('[name=name]').fill('Profil test');
 await page.getByRole('button',{name:'Créer un profil'}).click();
 for(const width of [360,390,768,1024,1440])await layout(page,width);
 assert.equal(await page.locator('.activity img').evaluateAll(imgs=>imgs.filter(i=>i.complete&&i.naturalWidth>0).length),6);
 for(const id of ['detective','tri','cameleon','laboratoire','batisseur','analyseur']){
  await page.locator('[data-start='+id+']').click();
  await act(page,'level').filter({hasText:id==='cameleon'?'On complète le verbe':'On approfondit'}).click();
  await act(page,'begin').click();
  for(const width of [360,390,768,1024,1440])await layout(page,width);
  if(id==='tri'){
   await answer(page,true);await page.reload();await act(page,'resume').click();
   assert.equal((await active(page)).run.draft.attempts,1);
   await answer(page);assert.equal((await active(page)).run.results[0].status,'retry');
  }
  if(id==='cameleon'||id==='analyseur'){
   await answer(page);await act(page,'next').click();
   const before=(await active(page)).run;
   await page.reload();await act(page,'resume').click();
   assert.equal((await active(page)).run.step,1);assert.deepEqual((await active(page)).run.results,before.results);
  }
  if(id==='laboratoire'){
   const r=(await active(page)).run,q=r.tasks[0].steps[0];
   if(q.kind==='write')await page.locator('textarea').fill('Brouillon');
   else await choice(page,q.options[0][1]).click();
   const before=(await active(page)).run.draft;
   await page.reload();await act(page,'resume').click();assert.deepEqual((await active(page)).run.draft,before);
   if(q.kind!=='write')await act(page,'clear').click();
  }
  await finish(page);
  assert.match(await page.locator('h1').innerText(),/Session terminée/);
  for(const width of [360,390,768,1024,1440])await layout(page,width);
  await act(page,'menu').click();
  console.log(id+' · série, bilan et largeurs vérifiés');
 }
 await act(page,'review').click();await act(page,'review-pick').first().click();
 const old=Object.keys((await active(page)).pending).length;
 await act(page,'review-begin').click();await finish(page);
 assert.equal(Object.keys((await active(page)).pending).length,old-1);
 await act(page,'menu').click();await act(page,'ultime').click();
 await page.selectOption('#ultimate-activity','tri');await act(page,'begin').click();
 await answer(page,true);
 assert.equal(await page.locator('#help').count(),0);
 assert.ok((await page.locator('[role=status]').innerText()).includes('Réponse enregistrée.'));
 await act(page,'leave').click();assert.equal(await act(page,'memo').count(),0);
 await act(page,'resume').click();await finish(page);
 assert.match(await page.locator('h1').innerText(),/Épreuve terminée/);
 await act(page,'menu').click();await act(page,'diagnostic').click();assert.equal((await active(page)).run.tasks.length,20);
 await answer(page);await act(page,'leave').click();
 const before=(await active(page)).run;
 await act(page,'profiles').click();
 const downloadable=page.waitForEvent('download');await act(page,'export').click();
 const f=await (await downloadable).path();
 const other=await browser.newContext();const imported=await other.newPage();
 await imported.goto(base);await act(imported,'profiles').click();await imported.locator('#import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:require('node:fs').readFileSync(f)});
 await imported.getByRole('status').waitFor();
 assert.deepEqual((await active(imported)).run,before);
 await imported.locator('[name=name]').fill('Autre profil');await imported.getByRole('button',{name:'Créer un profil'}).click();
 assert.equal((await active(imported)).run,null);
 assert.deepEqual(errors,[]);
 console.log('Remédiation, Mode ultime, diagnostic, profils et transfert entre contextes vérifiés.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
