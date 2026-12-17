const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.argv[2];
(async()=>{
 const {prime,factors,sieveSteps}=await import('./engine.mjs');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:850},acceptDownloads:true});
  page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  const btn=name=>page.getByRole('button',{name,exact:true});
  const click=name=>btn(name).click();
  const state=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('scool:maitres-des-nombres:1'));return d.profiles.find(p=>p.id===d.active);});
  const size=async()=>{
   for(const width of [360,390,430,768,1024,1440]){
    await page.setViewportSize({width,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width);
   }
   await page.setViewportSize({width:360,height:850});
  };
  const start=async(id,config={})=>{
   await page.goto(url+'?activite='+id);
   for(const [label,value] of Object.entries(config))await page.getByLabel(label,{exact:true}).selectOption(value);
   await click('Commencer');await size();
  };
  const fill=(label,value)=>page.getByRole('textbox',{name:label}).fill(String(value));
  const tile=value=>page.locator('[data-value="'+value+'"]');
  const playSieve=async()=>{
   const limit=(await state()).run.questions[0].limit;
   for(const step of sieveSteps(limit)){
    for(const n of step.expected)await tile(n).click();
    if(!['one','pivot'].includes(step.kind))await click('Valider');
    await page.getByText('✓ Bonne réponse',{exact:true}).waitFor();
    await click('Continuer');
   }
   await page.getByRole('heading',{name:/Bilan/}).waitFor();
  };
  await page.goto(url);await size();
  await click('Profils');await fill('Prénom ou pseudonyme','AB');await click('Créer un profil');
  await start('div');
  const q=(await state()).run.questions[0];
  assert.equal(q.kind,'yes');
  await tile(!q.expected[0]).click();
  assert.equal((await state()).run.attempts,1);
  await page.reload();await click('Reprendre · Les clés de la divisibilité');
  assert.equal((await state()).run.attempts,1);
  await tile(q.expected[0]).click();await click('Continuer');
  assert.equal((await state()).run.results[0].outcome,'corrected');
  const multiple=(await state()).run.questions[1];assert.equal(multiple.kind,'multi');
  const wrong=multiple.expected.length?[]:[multiple.options[0]];
  for(const n of wrong)await tile(n).click();
  await click('Valider');await click('Valider');
  assert(!await btn('Valider').count());
  await click('Continuer');assert.equal((await state()).run.results[1].outcome,'failed');
  const find=(await state()).run.questions[2];await tile(find.expected[0]).click();await click('Continuer');
  const digit=(await state()).run.questions[3];await fill('Chiffre manquant',digit.expected.at(-1));await click('Valider');await click('Continuer');
  const match=(await state()).run.questions[4];await tile(match.expected[0]).click();await click('Continuer');
  assert.equal((await state()).records.length,5);
  await click('Ma revanche');await click('Je m’entraîne');
  let run=(await state()).run;
  const answerReview=async()=>{
   const q=(await state()).run.questions[0];
   if(q.kind==='digit'){await fill('Chiffre manquant',q.expected[0]);await click('Valider');}
   else await tile(q.expected[0]).click();
  };
  await answerReview();await click('Continuer');
  await click('Ma revanche');await click('Vérifier sans aide');
  await answerReview();
  await page.getByText('Réponse enregistrée.',{exact:true}).waitFor();
  const reviewed=(await state()).review.key;
  await click('Continuer');assert(!(reviewed in (await state()).difficulties));
  await start('prime');
  const grid=(await state()).run.questions[0];
  await tile(1).click();await click('Annuler le dernier');assert.equal((await state()).run.selection.length,0);
  for(const n of grid.expected)await tile(n).click();
  await click('Valider');await click('Continuer');assert.equal((await state()).run.results[0].outcome,'autonomous');
  for(const mode of ['guided','free']){
   await start('sieve',{Niveau:'1',Accompagnement:mode});await playSieve();
  }
  await start('factor');
  run=(await state()).run;
  const n=run.questions[0].n;
  const wrongFactor=run.options.find(d=>n%d!==0);
  await tile(wrongFactor).click();await tile(wrongFactor).click();
  assert((await state()).run.feedback.locked);await click('Continuer');
  assert.equal((await state()).run.stack[0].d,factors(n)[0]);
  while((await state()).run.i===0){
   const q=(await state()).run.stack.at(-1).next;await tile(factors(q).at(-1)).click();await click('Continuer');
  }
  assert.equal((await state()).run.results[0].outcome,'failed');
  await start('factor',{Accompagnement:'middle'});
  run=(await state()).run;
  const first=run.questions[0].n, d=factors(first).at(-1);
  await fill('Facteur premier',d);await fill('Quotient',first/d+1);
  await click('Valider');assert.equal((await state()).run.feedback.key,'quotient');
  await fill('Quotient',first/d);await click('Valider');await click('Continuer');
  assert.equal((await state()).run.stack[0].next,first/d);
  await start('factor',{Accompagnement:'free',Écriture:'alternate'});
  run=(await state()).run;
  const counts={};
  for(const p of factors(run.questions[0].n))counts[p]=(counts[p]??0)+1;
  await fill('Décomposition',Object.entries(counts).map(([p,c])=>p+(c>1?'^'+c:'')).join(' × '));
  await click('Valider');await click('Continuer');
  assert.equal((await state()).run.results[0].outcome,'autonomous');
  await page.goto(url);await click('Mode ultime');await click('La fabrique des facteurs');await click('Commencer');
  await fill('Décomposition','1');await click('Valider');await page.getByText('Réponse enregistrée.',{exact:true}).waitFor();
  assert(!(await page.getByText('Explique-moi',{exact:true}).count()));
  assert(!(await btn('Valider').count()));
  assert.equal((await state()).run.attempts,1);
  await click('Continuer');await click('Enregistrer et quitter');
  await click('Parcours progressif');await click('Commencer l’étape');
  run=(await state()).run;assert.deepEqual(run.config.criteria,[2,3,5,10]);
  assert(!(await page.getByRole('checkbox').count()));
  await click('Retour aux activités');
  await click('AB');await fill('Prénom ou pseudonyme','CD');await click('Créer un profil');
  assert.equal((await state()).run,null);
  await click('CD');await click('AB');
  assert.equal((await state()).run.mode,'route');
  await click('AB');
  const exported=await Promise.all([page.waitForEvent('download'),click('Exporter tous les profils')]);
  const individual=await Promise.all([page.waitForEvent('download'),btn('Exporter').first().click()]);
  for(const [download,count] of [[exported[0],2],[individual[0],1]]){
   const fresh=await browser.newPage();
   await fresh.goto(url);await fresh.getByRole('button',{name:'Profils',exact:true}).click();
   await fresh.locator('input[type=file]').setInputFiles(await download.path());
   await fresh.getByText(count+' profil(s) importé(s).',{exact:true}).waitFor();await fresh.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Chromium : quatre activités, cinq formats de divisibilité, deux cribles, trois décompositions, reprise, revanche, ultime, exports et imports, six largeurs : OK.');
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
