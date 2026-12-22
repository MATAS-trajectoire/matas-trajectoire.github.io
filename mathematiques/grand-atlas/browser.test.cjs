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
  const searchBox=p.getByLabel('Trouve une notion');
  for(const [query,title] of [
   ['1/2 + 1/3','Additionner des fractions'],['1/2+1/3','Additionner des fractions'],
   ['comment additionner 1/2 et 1/3','Additionner des fractions'],
   ['règle de trois','Comprendre la proportionnalité'],['calcul avec des moins','Additionner des nombres relatifs']
  ]){
   await searchBox.fill(query);
   assert.equal(await p.locator('.grid h3').first().innerText(),title,query);
  }
  await searchBox.fill('123 456');
  assert.equal(await p.locator('.grid h3').count(),0);
  await click('Créer un profil');await p.getByLabel('Prénom ou pseudonyme').fill('Élève fictif');await button('Créer un profil');
  await p.goto(url+'#notion/fractions/decouvrir');
  await p.getByText('Fais-moi comprendre simplement',{exact:true}).click();
  await button('Découpage commun');
  const numerator=p.getByRole('slider',{name:'Numérateur A',exact:true});
  await numerator.press('ArrowRight');
  const value=await numerator.inputValue();
  const formula=await p.locator('#manipuler .math').innerText();
  await button('Afficher la première étape');
  await click('Je retiens');
  await p.waitForFunction(()=>location.hash==='#notion/fractions/retenir'&&Math.abs(document.querySelector('#retenir').getBoundingClientRect().top)<20);
  await click('Je manipule');
  await p.waitForFunction(()=>location.hash==='#notion/fractions/manipuler'&&Math.abs(document.querySelector('#manipuler').getBoundingClientRect().top)<20);
  assert.equal(await p.locator('#decouvrir details[open]').count(),1);
  assert.equal(await p.getByRole('button',{name:'Découpage commun'}).getAttribute('aria-pressed'),'true');
  assert.equal(await numerator.inputValue(),value);
  assert.equal(await p.locator('#manipuler .math').innerText(),formula);
  assert.equal(await p.locator('#faire li').count(),1);
  await p.reload();
  await p.waitForFunction(()=>Math.abs(document.querySelector('#manipuler').getBoundingClientRect().top)<20);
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
  await click('Quitter et enregistrer');await p.reload();await click('Reprendre la série');
  assert.deepEqual((await profile()).run,snapshot);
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
  await p.getByText('Les côtés de l’angle droit mesurent',{exact:false}).first().click();
  assert.ok(await p.getByText('L’hypoténuse vaut',{exact:false}).first().isVisible());
  // Choose the existing 7 m / 2 m variant using the fictitious profile's sequence.
  await p.evaluate(()=>{
   const key='scool:grand-atlas:1',db=JSON.parse(localStorage.getItem(key));
   db.profiles.find(profile=>profile.id===db.active).sequence=62;
   localStorage.setItem(key,JSON.stringify(db));
  });
  await p.reload();await p.goto(url+'#notion/pythagore');
  await button('Commencer l’entraînement');
  for(let i=0;i<4;i++)await question();
  assert.ok(await p.getByText(/sommet d’un mur vertical de 7 m.*à 2 m.*sol horizontal/).isVisible());
  await p.getByLabel('Ta réponse').fill('7,27');await button('Valider');
  assert.equal((await profile()).run.checked,false);
  await p.getByLabel('Ta réponse').fill('7,28');await button('Valider');
  assert.equal((await profile()).run.results.at(-1).status,'retry');
  await button('Continuer');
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
