const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.TEST_URL??'http://127.0.0.1:8701/';
const url=base+'mathematiques/grand-atlas/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/tmp/chromium',headless:true,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:850}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());p.setDefaultTimeout(6000);
  const button=(name)=>p.getByRole('button',{name,exact:true}).first().click();
  const click=(name)=>p.getByRole('link',{name,exact:true}).first().click();
  const profile=()=>p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('scool:grand-atlas:1'));return d.profiles.find(p=>p.id===d.active);});
  await p.goto(base);await click('Explorer le Grand Atlas →');
  await p.getByLabel('Trouve une notion').fill('règle de trois');
  assert.equal(await p.getByRole('link',{name:'Comprendre la proportionnalité',exact:true}).count(),1);
  await click('Créer un profil');await p.getByLabel('Prénom ou pseudonyme').fill('Élève fictif');await button('Créer un profil');
  const {pilots}=await import('./catalog.mjs');
  async function question(){
   const {run:r}=await profile(),q=r.tasks[r.index];
   if(q.choices)await button(q.display);
   else if(q.range){
    await p.getByRole('slider',{name:'Point d’arrivée'}).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'));},q.answer);
    await button('Valider');
   }else{await p.getByLabel('Ta réponse').fill(q.display);await button('Valider');}
   await button('Continuer');
  }
  const solve=async()=>{for(let i=0;i<6;i++){if((await profile()).run.complete)return;await question();}throw Error('Série incomplète');};
  for(const item of pilots){
   await p.goto(url+'#notion/'+item.id);
   assert.equal(await p.locator('#decouvrir details[open]').count(),0);
   await p.getByText('Explique-moi autrement',{exact:true}).click();
   await p.getByText('Fais-moi comprendre simplement',{exact:true}).click();
   assert.equal(await p.locator('#decouvrir details[open]').count(),2);
   const sliders=p.locator('#manipuler input[type=range]');
   assert.ok(await sliders.count()>=2);
   for(const limit of ['min','max']){
    for(const slider of await sliders.all())await slider.evaluate((e,limit)=>{e.value=e[limit];e.dispatchEvent(new Event('input'));},limit);
    for(const width of [360,390,768,1024,1440]){
     await p.setViewportSize({width,height:850});
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),item.id+' '+width);
    }
   }
   await button('Afficher la première étape');assert.equal(await p.locator('#faire li').count(),1);
   await button('Commencer l’entraînement');await solve();
   assert.ok((await profile()).run.results.every(x=>x.status==='auto'));
   await click('Retour à la fiche');await button('Vérifier mes acquis');await solve();
   assert.ok((await profile()).run.results.every(x=>x.status==='auto'));
  }
  await p.goto(url+'#notion/fractions');
  await button('Ajouter aux favoris');await button('Commencer l’entraînement');
  const q=(await profile()).run.tasks[0];
  await p.getByLabel('Ta réponse').fill(q.mistake.join('/'));await button('Valider');
  const snapshot=(await profile()).run;
  await p.reload();assert.deepEqual((await profile()).run,snapshot);
  assert.ok(await p.getByText('Garde le découpage commun',{exact:false}).isVisible());
  await p.getByLabel('Ta réponse').fill(q.display);await button('Valider');await button('Continuer');await solve();
  assert.equal((await profile()).run.results[0].status,'retry');
  assert.ok((await profile()).pending['fractions:fraction-denominators']);
  await click('Ma revanche');
  await p.getByText('Additionner des fractions · Addition des dénominateurs',{exact:true}).click();
  await button('Je m’entraîne');await solve();await button('Je vérifie');await solve();
  assert.equal((await profile()).pending['fractions:fraction-denominators'],undefined);
  await p.goto(url+'#notion/pythagore');await button('Vérifier mes acquis');
  await p.getByLabel('Ta réponse').fill('1');await button('Valider');
  assert.ok(await p.getByText('Réponse enregistrée.',{exact:true}).isVisible());
  assert.equal(await p.getByText('L’hypoténuse vaut',{exact:false}).count(),0);
  await button('Continuer');await solve();
  await p.goto(url+'#pilotage');
  const csv=p.waitForEvent('download');await button('Exporter le tableau CSV');assert.equal((await csv).suggestedFilename(),'pilotage-atlas.csv');
  await p.goto(url+'#profils');const saved=p.waitForEvent('download');await button('Tout exporter');const savedFile=await saved;
  const newContext=await browser.newContext(),other=await newContext.newPage();
  await other.goto(url+'#profils');
  await other.locator('input[type=file]').setInputFiles(await savedFile.path());
  await other.getByRole('button',{name:'Choisir',exact:true}).click();
  assert.equal(await other.evaluate(()=>JSON.parse(localStorage.getItem('scool:grand-atlas:1')).profiles[0].records.length),(await profile()).records.length);
  assert.deepEqual(errors,[]);
  console.log('Chromium : cinq fiches, cinq largeurs, valeurs limites, deux essais, reprise, vérification, Ma revanche, CSV et transfert de profil.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
