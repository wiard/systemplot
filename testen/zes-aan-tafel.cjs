// Start een lokale server; Puppeteer blijft buiten de app.
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8').replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
(async()=>{
 const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});
 try{for(const lang of ['nl','en'])for(const width of [390,1280]){
  const context=await browser.createBrowserContext(),p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
  await p.evaluateOnNewDocument(l=>Object.defineProperty(navigator,'language',{get:()=>l}),lang);
  await p.setRequestInterception(true);p.on('request',r=>r.isNavigationRequest()?r.respond({contentType:'text/html',body:html}):r.continue());
  await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8000');
  await p.click('[data-v=you]');await p.type('#alias','Proef');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
  await p.click('[data-v=make]');await p.type('#groupName','Proeftafel');await p.click('#make button');await p.waitForSelector('#appointment');
  assert.equal(await run(p,'MAX_MEMBERS'),6);
  assert.equal(await p.$$eval('.members .card',x=>x.length),6);assert.equal(await p.$$eval('.empty-seat',x=>x.length),5);
  // Een geldig terugpakket vult via de productie-scanroute de zesde stoel.
  await run(p,`(async()=>{
   const k=st.k[st.cur];for(let i=1;i<5;i++)k.leden.push({id:btoa('member0'+i),alias:'Proef '+i,sym:'🌻'});
   await A.invite();const pending=pendingList.at(-1),iv=crypto.getRandomValues(new Uint8Array(12));
   const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await returnKey(k.kring.sleutel),new TextEncoder().encode(JSON.stringify({m:{id:btoa('member05'),alias:'Proef 5',sym:'🌱'},n:pending.n})));
   await processCode(urlFor('r',{g:st.cur,i:bytes64(iv),d:bytes64(data)}));
  })()`);
  assert(await p.$('.party'));assert.equal(await run(p,'st.tablesFull'),1);assert.equal(await run(p,'st.seed'),true);
  await run(p,'dismissParty()');assert.equal(await p.$$eval('.empty-seat',x=>x.length),0);assert.equal(await p.$('[data-a=invite]'),null);
  assert((await p.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'Deze tafel is vol.':'This table is full.'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`/tmp/zes-${lang}-${width}-vol.png`,fullPage:true});
  await p.click('[data-v=make]');await p.waitForSelector('#make');await p.type('#groupName','Tweede proef');await p.click('#make button');await p.waitForSelector('#appointment');
  assert.equal(await run(p,'st.tablesStarted'),2);
  assert.deepEqual(await run(p,'Object.keys(st.k[st.cur]).sort()'),['kring','leden']);
  await run(p,"st.cur=st.kies[0];ga('group')");await p.click('.members button');await p.waitForSelector('dialog');await p.click('dialog .pri');await p.waitForSelector('.qr');await p.click('[data-v=group]');
  assert(await p.$('[data-a=invite]'));assert.equal(await p.$$eval('.empty-seat',x=>x.length),1);
  await run(p,`(()=>{st.k[st.cur].leden.push({id:btoa('member99'),alias:'Proef nieuw',sym:'🌱'});if(markFull(st))throw Error('dubbel geteld');draw()})()`);
  assert.equal(await run(p,'st.tablesFull'),1);await run(p,"save();ga('settings')");assert(await p.$('.seed-badge'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`/tmp/zes-${lang}-${width}-stickers.png`,fullPage:true});
  await p.reload();await p.waitForSelector('#unlock');await p.type('#pass','twaalf-tekens-123');await p.click('#unlock button');await p.waitForSelector('[data-v=settings]');
  assert.equal(await run(p,'st.tablesFull'),1);assert.equal(await run(p,'st.tablesStarted'),2);assert.equal(await run(p,'st.seed'),true);
  assert.deepEqual(errors,[]);console.log(`PASS zes aan tafel ${lang} ${width}`);await context.close();
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
