/* Run with Playwright installed and a local HTTP server serving the repository.
 * CHROMIUM_BIN is optional when Playwright's Chromium is installed.
 */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.argv[2];
const key='scool:maitres-du-temps:1';

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:360,height:850},acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.type()==='prompt'?d.accept('Mon test'):d.accept());
  const click = text => page.getByRole('button',{name:text,exact:true}).click();
  const profile=()=>page.evaluate(key=>{
   const db=JSON.parse(localStorage.getItem(key));return db?.profiles.find(p=>p.id===db.active);
  },key);
  const width=async()=>{
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  };
  const checkSizes=async()=>{
   for(const w of [360,390,430,768,1024,1440]){
    await page.setViewportSize({width:w,height:850});
    await width();
   }
   await page.setViewportSize({width:390,height:850});
  };
  const choose=async activity=>{
   await page.goto(url);
   if(activity instanceof RegExp)await page.getByRole('button',{name:activity}).and(page.locator('.activity')).click();
   else await click(activity);
   await width();
   for(let i=0;i<3;i++)await click('Continuer');
  };
  const start=async activity=>{await choose(activity);await click('Commencer');await width();};
  const respond=async correct=>{
   const run=(await profile()).run;
   const q=run.questions[run.i], step=q.steps[run.step];
   if(step.options){
    const value=correct?step.answers[0]:step.options.find(x=>!step.answers.includes(x));
    await click(value);
   }else if(step.tiles){
    const indices=[];
    for(const word of step.answers[0].split(' ')){
     const idx=step.tiles.findIndex((t,i)=>t===word&&!indices.includes(i));indices.push(idx);
     await page.getByRole('button',{name:word,exact:true}).filter({visible:true}).last().click();
    }
    await click('Annuler le dernier');
    assert.equal((await profile()).run.tokens.length,indices.length-1);
    await click('Tout effacer');
    assert.equal((await profile()).run.tokens.length,0);
    for(const index of indices)await page.getByRole('button',{name:step.tiles[index],exact:true}).last().click();
    await click('Valider');
   }else{
    await page.getByRole('textbox',{name:'Forme verbale'}).fill(correct?step.answers[0]:'erreur volontaire');
    await page.getByRole('textbox',{name:'Forme verbale'}).press('Enter');
   }
  };
  await page.goto(url);
  for(const w of [360,390,430,768,1024,1440]){
   await page.setViewportSize({width:w,height:850}); await width();
  }
  await page.setViewportSize({width:390,height:850});
  await click('Profils');
  await page.getByRole('textbox',{name:'Prénom, initiales ou pseudonyme'}).fill('AB');
  await click('Créer un profil');
  await start(/Le maître de la conjugaison/);
  await respond(false);
  assert.equal((await profile()).run.attempts,1);
  await page.reload();await click('Reprendre · Le maître de la conjugaison');
  assert.equal((await profile()).run.attempts,1);
  await respond(true);
  await click('Continuer');assert.equal((await profile()).run.results[0].outcome,'corrected');
  await respond(false);await respond(false);
  assert(await page.getByRole('textbox',{name:'Forme verbale'}).isDisabled());
  assert.equal((await profile()).run.attempts,2);
  await click('Continuer');assert.equal((await profile()).run.results[1].outcome,'failed');
  await respond(true);await click('Continuer');
  assert.equal((await profile()).run.results[2].outcome,'autonomous');
  await click('Enregistrer et quitter');
  await click('AB');await page.getByRole('textbox',{name:'Prénom, initiales ou pseudonyme'}).fill('CD');
  await click('Créer un profil');assert.equal((await profile()).run,null);
  await click('CD');await click('AB');
  assert.equal((await profile()).run.i,3);
  await choose(/Le maître de la conjugaison/);
  await click('Mémoriser cette configuration');
  assert.equal((await profile()).configurations.length,1);
  for(const name of [/Le détective/,/Le mécanicien/,/Le portail temporel/,/La machine/,/La carte d’identité/,/Le puzzle/,/Le réparateur/]){
   await start(name);await respond(true);await checkSizes();
   assert((await profile()).run.feedback.ok,name);
  }
  for(const mode of ['visible','hidden']){
   await choose(/Le Mémo des temps/);
   await page.getByRole('combobox',{name:'Variante du Mémo'}).selectOption(mode);
   await click('Commencer');await checkSizes();
   const m=(await profile()).run.memory;
   const first=0, second=m.cards.findIndex(c=>c.pair===m.cards[0].pair&&c.kind!==m.cards[0].kind);
   const wrong=m.cards.findIndex(c=>c.pair!==m.cards[0].pair);
   const tile=i=>page.locator('.memory button').nth(i);
   await tile(first).click();await tile(wrong).click();await click('Continuer');
   assert.equal((await profile()).run.memory.mistakes,1);
   await tile(first).click();await tile(second).click();assert.equal((await profile()).run.memory.done.length,1);
  }
  await start('Mode ultime');
  await respond(false);
  assert(await page.getByText('Réponse enregistrée.',{exact:true}).isVisible());
  assert.equal(await page.getByText('Réponse attendue',{exact:false}).count(),0);
  assert((await profile()).run.feedback.locked);
  await click('Continuer');
  await click('Enregistrer et quitter');
  await click('Ma revanche');
  await click('Je m’entraîne');
  await respond(true);await click('Continuer');
  await click('Je vérifie');await click('Commencer sans aide');
  await respond(true);await click('Continuer');
  assert(await page.getByRole('heading',{name:'Difficulté surmontée'}).isVisible());
  await start('Parcours progressif');
  const original=(await profile()).run.config;
  for(let i=0;i<original.count;i++){await respond(true);await click('Continuer');}
  await page.reload();
  await click('Reprendre le parcours progressif');
  assert.equal((await profile()).run.type,'mechanic');
  assert.deepEqual((await profile()).run.config,original);
  await click('Enregistrer et quitter');
  await click('AB');
  const [download]=await Promise.all([page.waitForEvent('download'),click('Exporter tous les profils')]);
  assert.equal(download.suggestedFilename(),'scool-temps-profils.json');
  const individual=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Exporter',exact:true}).first().click()]);
  assert.equal(individual[0].suggestedFilename(),'scool-temps-profil.json');
  const saved=await download.path();
  await page.locator('input[type=file]').setInputFiles(saved);
  await page.getByText('Cette sauvegarde est déjà présente.').waitFor();
  const fresh=await browser.newPage();
  await fresh.goto(url);
  await fresh.getByRole('button',{name:'Profils',exact:true}).click();
  await fresh.locator('input[type=file]').setInputFiles(saved);
  await fresh.getByText('2 profil(s) importé(s). Les profils existants sont conservés.').waitFor();
  const one=await individual[0].path();
  await fresh.locator('input[type=file]').setInputFiles(one);
  await fresh.getByText('Cette sauvegarde est déjà présente.').waitFor();
  assert.equal(await fresh.getByRole('button',{name:'AB',exact:true}).count(),1);
  await fresh.close();
  assert.deepEqual(errors,[]);
  console.log('Chromium · neuf activités, deux Mémo, limites et reprise, trois résultats, ultime, revanche, parcours, profils et export/import, six largeurs : OK.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
