const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=process.env.TEST_URL??'http://127.0.0.1:8679/anglais/time-masters/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:860}});
  page.on('dialog',d=>d.accept());
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  page.on("pageerror",error=>console.error(error));page.setDefaultTimeout(5000);
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const profile=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('scool:time-masters:1'));return d.profiles.find(x=>x.id===d.active);});
  const navigate=()=>page.goto(url);
  await navigate();await click('Créer un profil');
  await page.getByLabel('Prénom ou pseudonyme').fill('Fred Test');
  await click('Créer un profil');
  const names=['The Verb Collector','The Missing Forms','The Verb Families','The ED Factory','The Sound Detective','Complete the Story','The Right Verb','The Sentence Transformer','The Past Simple Repair Shop','The Perfect Builder','Complete the Experience','The Time Detective','The Magic Words','Have You Ever…?','The Perfect Repair Shop','The Quick Answer'];
  async function solve(){
   for(let i=0;i<45;i++){
    const {run:r}=await profile();
    if(r.complete)return;
    const q=r.tasks[r.index];
    if(q.tokens){
     const indexes=[];
     for(const word of q.fields[0].valid[0].split(' ')){
      const index=q.tokens.findIndex((token,j)=>token===word&&!indexes.includes(j));indexes.push(index);
      await page.getByRole('button',{name:word,exact:true}).filter({visible:true}).last().click();
     }
    }else for(const f of q.fields){
     if(f.choices)await click(f.valid[0]);
     else await page.getByLabel(f.label,{exact:true}).fill(f.valid[0]);
    }
    if(q.tokens||q.fields.length>1||!q.fields[0].choices)await click('Valider');
    await click('Continuer');
   }
   throw new Error('Series did not finish');
  }
  for(const name of names){
   console.log(name);
   await page.getByRole('button',{name,exact:true}).first().click();
   if(await page.getByLabel('Format').isVisible())await page.getByLabel('Format').selectOption('written');
   await click('C’est parti !');await solve();
   assert.equal(await page.getByRole('heading',{name:'Bilan de la série'}).count(),1,name);
   assert.ok((await profile()).run.records.every(r=>r.status==='auto'),name);
   await click('Retour aux activités');
  }
  await click('The Irregular Memory');await click('C’est parti !');
  let memory=(await profile()).run;
  await page.locator('.memory button').first().click();
  await navigate();await click('Reprendre la série');
  assert.deepEqual((await profile()).run.open,[memory.cards[0].id]);
  await page.locator('.memory button').nth(memory.cards.findIndex((c,i)=>i>0&&c.verb===memory.cards[0].verb)).click();
  for(const verb of new Set(memory.cards.map(c=>c.verb))){
   if(verb===memory.cards[0].verb)continue;
   for(const [index,c] of memory.cards.entries())if(c.verb===verb)await page.locator('.memory button').nth(index).click();
  }
  assert.equal(await page.getByRole('heading',{name:'Mission accomplie !'}).count(),1);
  await click('Retour aux activités');
  await click('Complete the Story');
  await page.getByLabel('Verbes',{exact:true}).selectOption('irréguliers');
  await click('Effacer');
  await page.getByLabel('go · aller',{exact:true}).check();
  await click('C’est parti !');
  await page.getByLabel('Past simple',{exact:true}).fill('wrong');
  await click('Valider');
  const before=(await profile()).run;
  await navigate();await click('Reprendre la série');
  assert.deepEqual((await profile()).run,before);
  await page.getByLabel('Past simple',{exact:true}).fill(before.tasks[0].fields[0].valid[0]);
  await click('Valider');await click('Continuer');
  assert.equal((await profile()).run.records[0].status,'retry');
  await solve();await click('Retour aux activités');
  await click('Mode ultime');
  await page.getByLabel('Compétence').selectOption('quick');
  await click('C’est parti !');
  await page.getByLabel('Réponse brève',{exact:true}).fill('incorrect');
  await click('Valider');
  assert.equal(await page.getByText('Réponse enregistrée.',{exact:true}).count(),1);
  assert.equal(await page.getByText('Réponse attendue',{exact:false}).count(),0);
  const ultimate=(await profile()).run;
  await click('Enregistrer et quitter');
  assert.equal(await page.getByRole('button',{name:'My Verb Book'}).count(),0);
  await navigate();await click('Reprendre la série');
  assert.deepEqual((await profile()).run,ultimate);
  await click('Continuer');await solve();
  assert.equal((await profile()).run.records[0].status,'fail');
  assert.equal(await page.getByRole('heading',{name:'Corrections'}).count(),1);
  await click('Retour aux activités');
  await click('Ma revanche');await click(before.tasks[0].verb+' → '+before.tasks[0].fields[0].valid[0]);await click('Je m’entraîne');
  await solve();await click('Je vérifie');await solve();await click('Retour aux activités');
  await click('Parcours progressif');
  assert.equal(await page.getByRole('button',{name:'🔒 The Missing Forms',exact:true}).first().isEnabled(),false);
  await page.getByRole('button',{name:'The Verb Collector',exact:true}).first().click();
  await solve();
  assert.ok((await profile()).milestones.includes('1:0'));
  await click('Retour aux activités');
  await click('Complete the Story');
  await click('Tous');
  await page.getByLabel('Verbes',{exact:true}).selectOption('mixte');
  await page.getByLabel('Récit').selectOption('The lost badge');
  await click('C’est parti !');
  const story=(await profile()).run;
  assert.equal(story.tasks.length,5);
  await page.getByLabel('Past simple',{exact:true}).fill('left');
  await click('Valider');await click('Continuer');
  assert.equal(await page.getByText('Relire le récit',{exact:true}).count(),1);
  await navigate();await click('Reprendre la série');await solve();await click('Retour aux activités');
  await page.getByRole('button',{name:'The Quick Answer',exact:true}).first().click();
  await page.getByLabel('Témoignage').selectOption('Oliver');
  await click('C’est parti !');
  assert.equal((await profile()).run.tasks.length,2);
  assert.ok((await profile()).run.tasks.every(q=>q.context.includes('Scotland')));
  await solve();await click('Retour aux activités');
  await click('The Daily Five');await solve();await click('Retour aux activités');
  await click('Diagnostic');await click('Je ne sais pas');await click('Continuer');
  assert.equal((await profile()).run.records[0].status,'unknown');
  await solve();await click('Retour aux activités');
  for(const width of [360,390,768,1024,1440]){
   await page.setViewportSize({width,height:850});
   for(const name of ['My Verb Book','Mes progrès']){
    await click(name);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${name} at ${width}`);
    await click('Retour aux activités');
   }
  }
  await click('Profils · Fred Test');
  const recordCount=(await profile()).records.length;
  const downloadPromise=page.waitForEvent('download');
  await click('Tout exporter');
  const download=await downloadPromise;
  const other=await browser.newPage();
  await other.goto(url);
  await other.getByRole('button',{name:'Créer un profil',exact:true}).click();
  await other.locator('input[type=file]').setInputFiles(await download.path());
  await other.getByRole('button',{name:'Choisir',exact:true}).click();
  assert.equal(await other.evaluate(()=>JSON.parse(localStorage.getItem('scool:time-masters:1')).profiles[0].records.length),recordCount);
  assert.deepEqual(errors,[]);
  console.log('Chromium : 17 activités, reprise après actualisation, Memory, Mode ultime, remédiation, Daily Five, diagnostic, étape du parcours, export/import et 5 largeurs.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
