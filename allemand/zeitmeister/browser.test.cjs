const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL??'http://127.0.0.1:8697/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/tmp/chromium',headless:true,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:820}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  const click=(name)=>p.getByRole('button',{name,exact:true}).first().click();
  const profile=()=>p.evaluate(()=>{const db=JSON.parse(localStorage.getItem('scool:zeitmeister:1'));return db.profiles.find(p=>p.id===db.active);});
  await p.goto(base);
  await p.getByRole('link',{name:'Jouer aux Zeitmeister →'}).click();
  await click('Créer un profil');
  await p.getByLabel('Prénom ou pseudonyme').fill('Élève fictif');
  await click('Créer un profil');
  async function solve(){
   for(let i=0;i<40;i++){
    const {run:r}=await profile();
    if(r.done)return;
    const q=r.tasks[r.index];
    if(q.tokens){
     const order=q.fields[0].valid[0].replace(/[.?]$/,'');
     let rest=order;const used=new Set();
     while(rest){
      const index=q.tokens.findIndex((t,i)=>!used.has(i)&&(rest===t||rest.startsWith(t+' ')));
      assert.notEqual(index,-1,rest);
      const text=q.tokens[index];used.add(index);
      await p.getByRole('button',{name:text,exact:true}).last().click();
      rest=rest.slice(text.length).trim();
     }
    }else{
     for(const f of q.fields){
      if(f.options)await click(f.valid[0]);
      else await p.getByLabel(f.label,{exact:true}).fill(f.valid[0]);
     }
    }
    if(q.tokens||q.fields.length>1||!q.fields[0].options)await click('Valider');
    await click('Continuer');
   }
   throw new Error('Série non terminée');
  }
  const {activities}=await import('./engine.mjs');
  for(const [id,name] of activities.filter(a=>a[0]!=='memory')){
   await click(name);await click('C’est parti !');await solve();
   assert.ok((await profile()).run.records.every(r=>r.status==='auto'),name);
   await click('Retour aux activités');
  }
  await click('Das Verb-Memory');await click('C’est parti !');
  const board=p.locator('.memory button'),game=(await profile()).run;
  await board.first().click();await p.reload();await click('Reprendre la série');
  assert.deepEqual((await profile()).run.open,[game.cards[0].id]);
  await board.nth(game.cards.findIndex(c=>c.pair!==game.cards[0].pair)).click();
  await click('Retourner les cartes');
  for(const pair of new Set(game.cards.map(c=>c.pair))){
   for(const [i,c] of game.cards.entries())if(c.pair===pair)await board.nth(i).click();
  }
  assert.equal((await profile()).run.done,true);
  await click('Retour aux activités');
  await click('Die fehlenden Formen');await click('C’est parti !');
  const q=(await profile()).run.tasks[0];
  await p.getByLabel('Präteritum',{exact:true}).fill(q.fields[0].valid[0]);
  await p.getByLabel('Partizip II',{exact:true}).fill('incorrect');
  await click('Valider');await p.reload();await click('Reprendre la série');
  assert.equal(await p.getByLabel('Präteritum',{exact:true}).isDisabled(),true);
  await p.getByLabel('Partizip II',{exact:true}).fill(q.fields[1].valid[0]);
  await click('Valider');assert.equal((await profile()).run.records[0].status,'retry');
  await click('Continuer');await solve();await click('Retour aux activités');
  await click('Mode ultime');await p.getByLabel('Compétence').selectOption('reparatur');await click('C’est parti !');
  await p.getByLabel('Phrase',{exact:true}).fill('Ich bin gefahrte.');
  await click('Valider');
  assert.equal(await p.getByText('Réponse enregistrée.',{exact:true}).count(),1);
  assert.equal(await p.getByText('Réponse attendue',{exact:false}).count(),0);
  assert.equal(await p.getByRole('button',{name:'Explique-moi'}).count(),0);
  await click('Enregistrer et quitter');
  assert.equal(await p.getByRole('button',{name:'Unser Verbbuch'}).count(),0);
  await p.reload();await click('Reprendre la série');await click('Continuer');await solve();
  assert.equal((await profile()).run.records[0].status,'fail');
  await click('Retour aux activités');
  await click('Parcours progressif');
  assert.equal(await p.getByRole('button',{name:'🔒 2 · Employer le présent',exact:true}).isDisabled(),true);
  await click('1 · Reconnaître les verbes usuels');await solve();
  assert.ok((await profile()).milestones.includes(0));
  await click('Retour aux activités');
  await click('Diagnostic');await click('Je ne sais pas');await click('Continuer');await solve();
  assert.equal((await profile()).run.records[0].status,'unknown');
  await click('Retour aux activités');
  await click('Die täglichen Fünf');await solve();await click('Retour aux activités');
  await click('Ma revanche');
  assert.ok((await profile()).pending&&Object.keys((await profile()).pending).length>=2);
  await click('Retour aux activités');
  for(const width of [360,390,768,1024,1440]){
   await p.setViewportSize({width,height:820});
   for(const path of ['Unser Verbbuch','Die Satzklammer','Die Geschichte']){
    await click(path);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width);
    await click('Retour aux activités');
   }
  }
  await click('Profils · Élève fictif');
  const filePromise=p.waitForEvent('download');await click('Tout exporter');
  const file=await filePromise, other=await browser.newPage();
  await other.goto(base+'allemand/zeitmeister/');
  await other.getByRole('button',{name:'Créer un profil',exact:true}).click();
  await other.locator('input[type=file]').setInputFiles(await file.path());
  await other.getByRole('button',{name:'Choisir',exact:true}).click();
  const recordCount=await other.evaluate(()=>JSON.parse(localStorage.getItem('scool:zeitmeister:1')).profiles[0].records.length);
  assert.equal(recordCount,(await profile()).records.length);
  assert.deepEqual(errors,[]);
  console.log('Chromium : 19 activités, reprise, Memory, deux tentatives, Mode ultime, parcours, diagnostic, Daily Five, import/export et cinq largeurs.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
