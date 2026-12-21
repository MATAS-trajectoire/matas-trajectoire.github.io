const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const base=process.env.TEST_URL??'http://127.0.0.1:8798/mathematiques/maitre-des-livrets/';
const key='scool:maitre-des-livrets:1';
const act=(p,id)=>p.locator('[data-action="'+id+'"]');
const item=(p,id,v)=>p.locator('[data-action="'+id+'"][data-value="'+v+'"]');
const data=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const active=async p=>{const s=await data(p);return s.profiles.find(x=>x.id===s.active);};
const run=async p=>(await active(p)).run;
const question=r=>r.tasks[r.index].steps[0];
const next=p=>act(p,'next').click();
async function answer(p,wrong=false){
 const r=await run(p),q=question(r);
 if(q.kind==='choice'){
  await item(p,'one',q.choices.findIndex(x=>wrong?x!==q.answer:x===q.answer)).click();
  return;
 }
 if(q.kind==='multi'){
  const wanted=wrong?q.choices.slice(0,1):q.answer;
  for(const x of new Set([...(r.draft.answer??[]),...wanted]))
   if((r.draft.answer??[]).includes(x)!==wanted.includes(x))await item(p,'select',q.choices.indexOf(x)).click();
 }else if(q.kind==='factors'||q.kind==='slots'){
  const wanted=q.kind==='slots'?q.slots.map(x=>x.answer):q.answer.slice(0,q.want);
  for(let i=0;i<wanted.length;i++)if(!r.draft.locked[i]){
   await p.locator('[data-field="'+i+'"]').fill(String(wrong&&i===wanted.length-1?999:wanted[i]));
  }
 }else await p.locator('[data-field=single]').fill(String(wrong?999:q.answer));
 if(q.kind==='text')await p.locator('[data-field=single]').press('Enter');
 else await p.locator('#response-form button[type=submit], #response-form button.primary').click();
}
async function finish(p){
 for(let i=0;i<60;i++){
  if((await run(p)).complete)return;
  if(!await act(p,'next').count())await answer(p);
  await next(p);
 }
 throw Error('Série inachevée');
}
async function layout(p){
 for(const width of [360,390,768,1024,1440]){
  await p.setViewportSize({width,height:865});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Débordement à '+width);
 }
}
async function create(p,name){
 await act(p,'profiles').click();await p.locator('[name=name]').fill(name);await p.locator('#new-profile button').click();
}
async function resume(p){await p.reload();await act(p,'resume').click();}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const context=await b.newContext({acceptDownloads:true}),p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(new URL('../../',base).href);
 await p.selectOption('#subject','Mathématiques');
 for(const level of ['7P','9e','10e','11e']){
  await p.selectOption('#level',level);
  assert.equal(await p.getByRole('link',{name:/Jouer au Maître des livrets/}).isVisible(),true);
 }
 await p.getByRole('link',{name:/Jouer au Maître des livrets/}).click();
 await create(p,'Profil recette');await layout(p);
 await p.waitForFunction(()=>[...document.querySelectorAll('.activity img')].filter(i=>i.complete&&i.naturalWidth).length===8);
 for(const activity of ['duel','calcul','detecteur','diviseur','famille','memory','multiples','batisseur']){
  await p.locator('[data-start="'+activity+'"]').click();
  if(activity==='famille')await p.selectOption('[data-config=level]','1');
  if(activity==='detecteur')await p.selectOption('[data-config=format]','ecrit');
  await act(p,'begin').click();
  await layout(p);
  if(activity==='duel'){
   await answer(p,true);await resume(p);assert.equal((await run(p)).draft.tries,1);
   await answer(p,true);assert.equal((await run(p)).draft.tries,2);assert.ok(await act(p,'one').first().isDisabled());
  }
  if(activity==='detecteur'){
   await p.locator('[data-field=single]').fill('7');
   await resume(p);assert.equal(await p.locator('[data-field=single]').inputValue(),'7');
  }
  if(activity==='famille'){
   const q=question(await run(p));assert.ok(await p.locator('.triangle').count());
   await answer(p,true);
   assert.equal((await run(p)).draft.locked.filter(Boolean).length,q.slots.length-1);
   await resume(p);assert.equal(await p.locator('.slots input[readonly]').count(),q.slots.length-1);
  }
  if(activity==='memory'){
   const start=await run(p),recordsBefore=(await active(p)).records.length;
   const [a,c]=[start.memory.deck[0],start.memory.deck.find(x=>x.value!==start.memory.deck[0].value)];
   await item(p,'card',a.id).click();await resume(p);assert.deepEqual((await run(p)).memory.open,[a.id]);
   await item(p,'card',c.id).click();await act(p,'memory-close').click();
   const match=start.memory.deck.find(x=>x.value===a.value&&x.id!==a.id);
   await item(p,'card',a.id).click();await item(p,'card',match.id).click();
   await resume(p);assert.equal((await run(p)).memory.found.length,2);
   for(const original of start.memory.deck){
    if((await run(p)).memory.found.includes(original.id))continue;
    const mate=start.memory.deck.find(x=>x.value===original.value&&x.id!==original.id);
    await item(p,'card',original.id).click();await item(p,'card',mate.id).click();
   }
   assert.equal((await active(p)).records.length,recordsBefore);
   assert.match(await p.locator('h1').innerText(),/Memory terminé/);
  }else{
   await finish(p);assert.match(await p.locator('h1').innerText(),/Session terminée/);
  }
  await layout(p);await act(p,'menu').click();console.log(activity+' · série et bilan aux cinq largeurs');
 }
 await act(p,'tableau').click();await layout(p);await act(p,'fill').click();
 assert.ok(await p.locator('[data-table-input]').count());
 await act(p,'menu').click();await act(p,'progress').click();
 await layout(p);await p.selectOption('[data-config=board-view]','div');
 assert.ok(await p.locator('.livrets-table').count());
 await act(p,'menu').click();await act(p,'review').click();await act(p,'review-choice').first().click();
 assert.equal(await p.locator('h1').innerText(),'Je comprends');
 await act(p,'review-start').click();for(let i=0;i<3;i++){await answer(p);await next(p);}
 await resume(p);assert.equal(await p.locator('h1').innerText(),'Je vérifie');assert.equal(await p.locator('#help').count(),0);
 await finish(p);await act(p,'menu').click();
 await act(p,'daily').click();const daily=(await run(p)).tasks;
 await resume(p);assert.deepEqual((await run(p)).tasks,daily);await finish(p);await act(p,'menu').click();
 await act(p,'ultime').click();
 await p.locator('[data-operation=mul]').uncheck();
 await p.locator('[data-operation=div]').uncheck();
 await act(p,'begin').click();
 const wrongHole=question(await run(p));
 assert.equal(wrongHole.form,'ml');
 assert.equal(wrongHole.activity,'mixte');
 await answer(p,true);
 assert.equal((await p.locator('.panel [role=status]').innerText()).trim(),'Réponse enregistrée.');
 await act(p,'leave').click();assert.equal(await act(p,'tableau').count(),0);
 await act(p,'resume').click();await finish(p);
 const firstResult=p.locator('article.card').filter({has:p.getByRole('heading',{name:wrongHole.calc,exact:true})}).first();
 await firstResult.getByText('Pour trouver le facteur manquant, divise le produit par le facteur connu : '+(wrongHole.a*wrongHole.b)+' ÷ '+wrongHole.b+' = '+wrongHole.a+'.',{exact:true}).waitFor();
 assert.equal((await run(p)).results[0].status,'fail');
 assert.equal((await run(p)).results.filter(x=>x.status==='auto').length,9);
 await act(p,'menu').click();
 await act(p,'parcours').click();await item(p,'level',1).click();await act(p,'begin').click();
 await finish(p);assert.equal((await active(p)).level,2);await act(p,'menu').click();
 const before=(await active(p)).records.length;
 await act(p,'chrono').click();await act(p,'begin').click();await act(p,'leave').click();
 const elapsed=(await run(p)).elapsed;await p.waitForTimeout(1100);
 assert.equal((await run(p)).elapsed,elapsed);
 await act(p,'resume').click();await finish(p);
 assert.equal((await active(p)).records.length,before);
 assert.equal((await active(p)).chrono.length,1);await act(p,'menu').click();
 await act(p,'diagnostic').click();assert.equal((await run(p)).tasks.length,30);await act(p,'unknown').click();
 assert.equal((await run(p)).results[0].status,'unknown');await act(p,'leave').click();
 const saved=await run(p);await act(p,'profiles').click();
 const request=p.waitForEvent('download');await act(p,'export-all').click();
 const bytes=fs.readFileSync(await (await request).path());
 const imported=await b.newContext(),target=await imported.newPage();
 await target.goto(base);await act(target,'profiles').click();
 await target.locator('#import').setInputFiles({name:'livrets.json',mimeType:'application/json',buffer:bytes});
 await target.getByRole('status').waitFor();assert.deepEqual(await run(target),saved);
 await target.locator('[name=name]').fill('Autre profil');await target.locator('#new-profile button').click();
 assert.equal(await run(target),null);await act(target,'profiles').click();await act(target,'profile').first().click();assert.deepEqual(await run(target),saved);
 assert.deepEqual(errors,[]);
 console.log('Tableau, carte, reprises, remédiation, entraînement du jour, ultime, parcours, chrono, diagnostic et profils vérifiés.');
 }finally{await b.close();}
})().catch(error=>{console.error(error);process.exit(1);});
