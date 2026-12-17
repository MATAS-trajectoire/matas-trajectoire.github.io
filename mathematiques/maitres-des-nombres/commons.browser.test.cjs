const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const url=process.argv[2], key='scool:maitres-des-nombres:1';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:360,height:850}});
  p.setDefaultTimeout(6000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  const click=name=>p.getByRole('button',{name,exact:true}).click();
  const state=()=>p.evaluate(key=>{const d=JSON.parse(localStorage.getItem(key));return d.profiles.find(e=>e.id===d.active)},key);
  const tile=v=>p.locator('[data-value="'+v+'"]');
  const setup=async(id,type,extra={})=>{
   await p.goto(url+'?activite='+id);
   if(type)await p.getByLabel(id==='hunt'?'Notions':'Type d’exercice',{exact:true}).selectOption(type);
   for(const [name,value] of Object.entries(extra))await p.getByLabel(name,{exact:true}).selectOption(value);
   await click('Commencer');
  };
  const width=async()=>{
   for(const w of [360,390,430,768,1024,1440]){
    await p.setViewportSize({width:w,height:850});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w);
   }
   await p.setViewportSize({width:360,height:850});
  };
  async function answer(wrong=false){
   const run=(await state()).run, s=run.questions[run.i].steps[run.steps];
   if(s.options){
    if(s.multi){
     for(const n of s.expected)await tile(n).click();
     await click('Valider');
    }else await tile(wrong?s.options.find(n=>!s.expected.includes(n)):s.expected[0]).click();
   }else if(s.fields){
    for(const f of s.fields)await p.getByRole('textbox',{name:f.label,exact:true}).fill(String(f.answer+(wrong?1:0)));
    await click('Valider');
   }else{
    const {factors}=await import('./engine.mjs');
    const expected=s.product?s.product===1?'1':factors(s.product).join('×'):s.expected.slice().reverse().join(', ');
    const input=p.getByRole('textbox',{name:s.entry==='product'?'Décomposition':s.entry==='list'?'Nombres':'Réponse',exact:true});
    await input.fill(wrong?'0':expected);await click('Valider');
   }
  }
  async function question(){
   const i=(await state()).run.i;
   while((await state()).run?.i===i){await answer();await click('Continuer');}
  }
  await p.goto(url);
  const legacy={version:1,active:'legacy',profiles:[{id:'legacy',name:'Profil existant',routeIndex:7,records:[{activity:'prime',outcome:'autonomous'}],difficulties:{},run:null,review:null}]};
  await p.evaluate(([key,value])=>localStorage.setItem(key,JSON.stringify(value)),[key,legacy]);
  await p.reload();
  assert.equal(await p.locator('.activity').count(),7);
  await width();
  await click('Reprendre le parcours progressif');await click('Commencer l’étape');
  assert.equal((await state()).run.config.activity,'hunt');
  assert.equal((await state()).routeIndex,7);
  await click('Retour aux activités');
  await setup('hunt','open');
  await question();
  assert.equal((await state()).run.results[0].outcome,'autonomous');
  await setup('ppmc','visual');
  assert.equal(await p.locator('.number-track').count(),2);
  assert.equal(await p.locator('.meeting').count(),0);
  await width();await answer(true);
  assert.equal((await state()).run.attempts,1);
  await p.reload();await click('Reprendre · Le rendez-vous des multiples — PPMC');
  assert.equal((await state()).run.attempts,1);
  await answer(true);
  assert((await state()).run.feedback.locked);
  assert.equal(await p.locator('.meeting').count(),2);
  await click('Continuer');assert.equal((await state()).run.results[0].outcome,'failed');
  assert((await state()).difficulties['common-ppmc']);
  await click('Enregistrer et quitter');
  await click('Ma revanche');await click('Je m’entraîne');await question();
  await click('Ma revanche');await click('Vérifier sans aide');await question();
  assert(!(await state()).difficulties['common-ppmc']);
  for(const [id,type] of [['pgdc','visual'],['pgdc','guided'],['ppmc','guided'],['ppmc','factors'],['pgdc','decompose'],['ppmc','compare']]){
   const extra=['factors','decompose'].includes(type)?{'Nombre d’entiers':'3'}:{};
   await setup(id,type,extra);await width();await question();
   assert.equal((await state()).run.results[0].outcome,'autonomous',[id,type]);
  }
  await setup('mixed','mixed');await question();
  assert.equal((await state()).run.results[0].outcome,'autonomous');
  await p.goto(url);await click('Mode ultime');await click('PPMC ou PGDC ?');await click('Commencer');
  await answer(true);
  assert.equal(await p.getByText('Réponse enregistrée.',{exact:true}).count(),1);
  assert.equal(await p.getByText('Explique-moi',{exact:true}).count(),0);
  assert.equal(await p.locator('.meeting').count(),0);
  assert((await state()).run.feedback.locked);await click('Continuer');
  assert.equal(await p.locator('.number-lines').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Chromium : sept cartes, profil version 1, étape 8, séries guidées et autonomes, trois nombres, deux essais persistés, revanche et ultime : OK.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
