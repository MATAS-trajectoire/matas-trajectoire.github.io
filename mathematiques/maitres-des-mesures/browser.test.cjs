const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL??'http://127.0.0.1:8706/';
const url=base+'mathematiques/maitres-des-mesures/',atlas=base+'mathematiques/grand-atlas/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM??'/tmp/chromium',headless:true,args:['--no-sandbox']});
 try{
  const p=await b.newPage({viewport:{width:390,height:820}});p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  const button=name=>p.getByRole('button',{name,exact:true}).first().click();
  const link=name=>p.getByRole('link',{name,exact:true}).first().click();
  const get=()=>p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('scool:maitres-des-mesures:1'));return d.profiles.find(p=>p.id===d.active);});
  await p.goto(base);await link('Jouer aux Maîtres des mesures →');await link('Créer un profil');
  await p.getByLabel('Prénom ou pseudonyme').fill('Élève fictif');await button('Créer un profil');
  await p.goto(url+'#decouvrir/longueur');
  assert.ok(await p.getByText('3,45 m = 345 cm.',{exact:false}).last().isVisible());
  await p.getByLabel('Mesure à convertir').fill('0,004');
  await p.getByLabel('Unité de départ').selectOption('km');await p.getByLabel('Unité d’arrivée').selectOption('m');
  assert.ok(await p.getByText('0,004 km = 4 m.',{exact:false}).isVisible());
  async function answer(){
   const r=(await get()).run,q=r.tasks[r.index];
   if(q.kind==='choice')await button(q.answer);
   else{
    if(q.kind==='table'){
     const inputs=p.locator('form .measure-grid input');
     for(const [i,c] of q.cells.entries())if(c.digit)await inputs.nth(i).fill(c.digit);
    }else if(q.kind==='comma')await p.getByLabel('Position de la virgule',{exact:true}).selectOption(String(q.point));
    else await p.getByLabel('Ta réponse',{exact:true}).fill(q.answer);
    await button('Valider');
   }
   await button('Continuer');
  }
  async function solve(){
   for(let i=0;i<25;i++){if((await get()).run.complete)return;await answer();}
   throw Error('Série non terminée');
  }
  for(const name of ['tableau','virgule','convertir','unite','comparer','estimer','reparer','problemes','pont']){
   await p.goto(url+'#entrainer/'+(name==='pont'?'pont':'mixte')+'/'+name);await button('Commencer');await solve();
   assert.ok((await get()).run.results.every(x=>x.status==='auto'),name);
  }
  await p.goto(url+'#entrainer/masse/convertir');await button('Commencer');
  await p.getByLabel('Ta réponse').fill('0');await button('Valider');
  const snapshot=(await get()).run;
  await link('Ouvrir la fiche de l’Atlas');
  await p.getByRole('heading',{name:'Convertir des masses',exact:true}).waitFor({state:'visible'});
  await p.goBack();await p.reload();assert.deepEqual((await get()).run,snapshot);
  await solve();assert.equal((await get()).run.results[0].status,'retry');
  await p.goto(url+'#revanche');
  await p.locator('details summary').first().click();await button('Je m’entraîne');await solve();
  await button('Je vérifie');await solve();assert.equal(Object.keys((await get()).pending).length,0);
  await p.goto(url+'#ultime');await p.getByLabel('Activité',{exact:true}).selectOption('convertir');await button('Commencer');
  const q=(await get()).run.tasks[0];
  await p.getByLabel('Ta réponse').fill('0');await button('Valider');
  assert.ok(await p.getByText('Réponse enregistrée.',{exact:true}).isVisible());
  assert.equal(await p.getByText(q.explain,{exact:true}).count(),0);
  await button('Continuer');await solve();assert.equal((await get()).run.results[0].status,'fail');
  for(const kind of ['tableau','virgule']){
   await p.goto(url+'#ultime');
   await p.getByLabel('Activité',{exact:true}).selectOption(kind);
   await button('Commencer');
   const q=(await get()).run.tasks[0];
   if(kind==='tableau')await p.locator('form .measure-grid input').first().fill('9');
   else await p.getByLabel('Position de la virgule',{exact:true}).selectOption(String(q.point-1));
   await button('Valider');
   assert.equal(await p.locator('h4').count(),0);
   await button('Continuer');await solve();await p.reload();
   await p.locator('details summary').first().click();
   const detail=p.locator('details').first();
   if(kind==='tableau'){
    assert.equal(await detail.getByRole('columnheader').count(),2*q.cells.length+await detail.locator("th[colspan]").count());
    assert.equal((await detail.locator('table').first().locator('td').first().innerText()).replace(',','').trim(),'9');
    assert.deepEqual(await detail.locator('table').nth(1).locator('td').allTextContents().then(xs=>xs.map(x=>x.replace(',','').trim())),q.cells.map(c=>c.digit));
   }else{
    assert.equal(await detail.getByRole('heading',{name:'Position choisie'}).count(),1);
    assert.equal(await detail.getByRole('heading',{name:'Position correcte'}).count(),1);
    const shown=await detail.locator('.visible-comma').evaluateAll(nodes=>nodes.map(n=>n.parentElement.textContent));
    assert.equal(shown.length,2);assert.notEqual(shown[0],shown[1]);
   }
  }
  await p.goto(url+'#diagnostic');await button('Commencer le diagnostic');await solve();
  assert.equal((await get()).run.results.length,24);
  assert.equal(await p.getByRole('heading',{name:'Tableau saisi'}).count(),0);
  const diagnostic=(await get()).run.results;
  for(const kind of ['table','comma']){
   const i=diagnostic.findIndex(r=>r.task.kind===kind),detail=p.locator('details').nth(i);
   assert.ok(i>=0);await detail.locator('summary').click();
   assert.equal(await detail.getByRole('heading',{name:kind==='table'?'Tableau corrigé':'Position correcte'}).count(),1);
  }
  await p.goto(url+'#parcours/longueur');await button('1 · Je découvre les unités');await solve();
  assert.equal((await get()).milestones.longueur,1);
  await p.goto(atlas);
  for(const [query,name] of [['3,5 m en cm','Convertir des longueurs'],['250 g en kg','Convertir des masses'],['750 mL en L','Convertir des capacités'],['2 m² en cm²','Convertir des aires'],['2 m³ en cm³','Convertir des volumes'],['750 mL en dm³','Relier volumes et capacités']]){
   await p.getByLabel('Trouve une notion').fill(query);
   assert.equal(await p.locator('.grid h3').first().innerText(),name);
  }
  await link('Convertir des capacités');
  await p.getByLabel('Mesure à convertir').fill('750');
  await link('Je retiens');await link('Je manipule');assert.equal(await p.getByLabel('Mesure à convertir').inputValue(),'750');
  await p.goto(url+'#decouvrir/aire');
  await p.getByRole('slider').fill('3');assert.ok(await p.getByText('3 × 10 = 30 carrés de 1 cm²').isVisible());
  await p.goto(url+'#decouvrir/volume');
  await p.getByRole('slider').fill('3');assert.equal(await p.locator('.measure-tool svg rect').count(),300);
  await p.getByText('Voir le tableau complet').click();
  assert.equal(await p.locator('.measure-tool details table tbody td').count(),21);
  await p.goto(url+'#decouvrir/pont');
  await p.getByRole('slider').fill('4');assert.ok(await p.getByText('4 dm³ = 4 L · 4 cm³ = 4 mL').isVisible());
  for(const width of [360,390,768,1024,1440]){
   await p.setViewportSize({width,height:820});
   for(const where of [atlas+'#notion/convertir-masse/manipuler',url+'#decouvrir/masse',url+'#entrainer/masse/tableau',url+'#decouvrir/volume',atlas+'#notion/convertir-aire/manipuler',atlas+'#notion/convertir-pont/manipuler']){
    await p.goto(where);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),where+' '+width);
   }
  }
  await p.goto(url+'#profils');const download=p.waitForEvent('download');await button('Tout exporter');const file=await download;
  const other=await b.newPage();await other.goto(url+'#profils');await other.locator('[type=file]').setInputFiles(await file.path());
  await other.getByRole('button',{name:'Choisir',exact:true}).click();
  assert.equal(await other.evaluate(()=>JSON.parse(localStorage.getItem('scool:maitres-des-mesures:1')).profiles[0].records.length),(await get()).records.length);
  assert.deepEqual(errors,[]);console.log('Chromium : neuf activités, diagnostic, parcours, reprise Atlas, Ma revanche, Mode ultime, import/export et cinq largeurs.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
