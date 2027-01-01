// python3 -m http.server 8000; SYSTEMPLOT_PUPPETEER=/pad/naar/puppeteer node testen/f3-11-compact.cjs
const assert=require('node:assert/strict'),fs=require('node:fs');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const source=fs.readFileSync('index.html','utf8');
const html=source.replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
 const contexts=[],pages=[],errors=[],requests=[];
 for(let i=0;i<7;i++){
 const ctx=await browser.createBrowserContext(),p=await ctx.newPage();contexts.push(ctx);pages.push(p);
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
 await p.evaluateOnNewDocument(l=>{Object.defineProperty(navigator,'language',{get:()=>l});window.wakeRequests=0;window.wakeReleases=0;Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{wakeRequests++;return {release:async()=>{wakeReleases++},addEventListener(){}}}}})},lang);
 await p.setRequestInterception(true);p.on('request',r=>r.isNavigationRequest()?r.respond({status:200,contentType:'text/html',body:html}):r.continue());p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8000');await p.click('[data-v=you]');await p.type('#alias','Profiel '+i);await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
 assert.equal(await p.$('[data-a=pasteNote]'),null);assert.equal(await p.$$eval('#app .pri',els=>els.length),2);
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 }
 const [host,...guests]=pages;
 await host.click('[data-v=make]');await host.type('#groupName','Compact');await host.click('#make button');await host.waitForSelector('#appointment');await host.click('[data-a=invite]');await host.waitForSelector('.qr');
 await host.screenshot({path:`/tmp/f311-${lang}-${width}-invite.png`});let invitation=await run(host,'qrURL');assert.equal(await run(host,'pendingList.at(-1).exp-Date.now()>299000'),true);
 assert.equal(await host.evaluate(()=>wakeRequests),1);
 await run(host,"(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})()");
 assert.equal(await run(host,'qrURL'),invitation);assert(await host.$('.qr'));assert.equal(await host.evaluate(()=>wakeRequests),2);
 // Resume at t=185s: keep the QR, but refresh at its original t=240s deadline.
 await run(host,`(()=>{
 window.realNow=Date.now;window.testNow=realNow();Date.now=()=>testNow;
 window.realTimeout=setTimeout;window.realClearTimeout=clearTimeout;window.scheduled=new Map();
 window.setTimeout=(fn,ms,...args)=>{const id=realTimeout(fn,ms,...args);scheduled.set(id,{fn,ms,at:Date.now()+ms});return id};
 window.clearTimeout=id=>{scheduled.delete(id);realClearTimeout(id)};
 window.inviteStart=pendingList.at(-1).exp-300000;
 window.setHidden=value=>{Object.defineProperty(document,'hidden',{configurable:true,value});document.dispatchEvent(new Event('visibilitychange'))};
 testNow=inviteStart+180000;setHidden(true);
 })()`);
 assert.equal(await run(host,'inviteTimer===null&&inviteDeadline===null'),true);
 await run(host,'testNow=inviteStart+185000;setHidden(false)');
 assert.equal(await run(host,'qrURL'),invitation);
 assert.equal(await run(host,'scheduled.get(inviteDeadline).ms'),55000);
 assert.equal(await run(host,'scheduled.get(inviteDeadline).at'),await run(host,'pendingList.at(-1).exp-60000'));
 await run(host,'testNow=scheduled.get(inviteDeadline).at;scheduled.get(inviteDeadline).fn()');
 assert.notEqual(await run(host,'qrURL'),invitation);
 assert.equal(await run(host,'pendingList.at(-1).exp-Date.now()'),300000);
 // Scanner return preserves a fresh QR and immediately replaces a nearly expired one.
 await run(host,'A.scan()');assert.equal(await run(host,'inviteTimer===null&&inviteDeadline===null'),true);
 await run(host,"ga('invite')");const beforeScanExpiry=await run(host,'qrURL');
 await run(host,'A.scan();testNow=pendingList.at(-1).exp-59000');
 await run(host,"ga('invite')");assert.notEqual(await run(host,'qrURL'),beforeScanExpiry);
 assert.equal(await run(host,'pendingList.at(-1).exp-Date.now()'),300000);
 // Leaving clears both timers; restore the real clock before the remaining scenarios.
 await run(host,"ga('group')");assert.equal(await run(host,'inviteTimer===null&&inviteDeadline===null'),true);
 await run(host,'Date.now=realNow;window.setTimeout=realTimeout;window.clearTimeout=realClearTimeout;delete document.hidden;A.invite()');invitation=await run(host,'qrURL');
 // The QR encoding is decoded by the production parser in six isolated guest profiles.
 for(const guest of guests){await run(guest,`processCode(${JSON.stringify(invitation)})`);assert.equal(await run(guest,'st.s'),'joined');assert.equal(await guest.$('.qr'),null);assert(await guest.$('[data-a=showName]'));await run(guest,'dismissParty()');await guest.screenshot({path:`/tmp/f311-${lang}-${width}-joined.png`});await guest.click('.pri[data-v=group]');assert.equal(await run(guest,'st.kies.length'),1)}
 assert.deepEqual(await run(host,'st.k[st.cur].leden.map(m=>m.alias)'),['Profiel 0']);
 const message=await run(host,"makeMessage(st.cur,'Zes profielen lezen dit')");
 for(const p of pages)assert.equal(await run(p,`readMessage(${JSON.stringify(message)}).then(x=>x.message)`),'Zes profielen lezen dit');
 // The optional return code still adds the name to the inviter's local list.
 await run(guests[0],`processCode(${JSON.stringify(invitation)})`);await run(guests[0],'dismissParty()');await guests[0].click('[data-a=showName]');assert(await guests[0].$('.qr'));
 await run(host,`processCode(${JSON.stringify(await run(guests[0],'qrURL'))})`);assert.equal(await run(host,'st.k[st.cur].leden.length'),2);await run(host,'dismissParty()');
 // Renewal sits apart at the bottom and always asks before changing anything.
 assert.equal(await host.$eval('[data-a=renewGroupKey]',el=>el.parentElement===document.querySelector('#app').lastElementChild),true);
 assert.equal(await host.$eval('[data-a=renewGroupKey]',el=>!!(document.querySelector('[data-a=scan]').compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)),true);
 const snapshot=()=>run(host,'JSON.stringify({st,groups:[...kringGegevens],storage:{...localStorage},pendingList,qrURL,showRescan,busy})');
 const beforeCancel=await snapshot();
 const question=lang==='nl'?'Iedereen ligt eruit en moet jouw code opnieuw scannen. Doorgaan?':'Everyone is locked out and must scan your code again. Continue?';
 for(const accept of [false,true]){
  const clickPromise=host.click('[data-a=renewGroupKey]');
  await host.waitForSelector('dialog[aria-labelledby="confirm-title"]');
  const text=await host.$eval('dialog[aria-labelledby="confirm-title"] p',e=>e.textContent);
  assert.equal(text,question);
  await host.click(`dialog button[value="${accept?'yes':'no'}"]`);
  await host.waitForFunction(()=>!document.querySelector('dialog[aria-labelledby="confirm-title"]'));
  await clickPromise;
  if(!accept){assert.equal(await snapshot(),beforeCancel);assert.equal(await run(host,'st.s'),'group')}
 }
 const oldKey=JSON.parse(beforeCancel).st.k[await run(host,'st.cur')].kring.sleutel;await host.waitForSelector('.qr');assert.equal(await run(host,'kringGegevens.get(st.cur).seq'),1);assert.notEqual(await run(host,'st.k[st.cur].kring.sleutel'),oldKey);assert.equal(await run(host,'st.k[st.cur].leden.length'),1);assert((await host.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'opnieuw scannen':'scan again'));
 const fresh=await run(host,"makeMessage(st.cur,'Nieuw')");assert(await run(guests[1],`readMessage(${JSON.stringify(fresh)}).then(()=>false,()=>true)`));
 await run(host,"ga('home')");assert.equal(await run(host,'pendingList.length'),0);assert(await host.$('[data-a=pasteNote]'));
 for(const ua of ['iPhone','iPad','Android']){await host.setUserAgent(ua);await host.click('[data-a=scan]');await host.waitForSelector('[data-a=retryCamera]');assert.equal(await host.$$eval('#scan-status li',e=>e.length),ua==='Android'?3:4);if(ua!=='Android')assert.deepEqual(await host.$$eval('#scan-status li',els=>els.map(el=>el.textContent)),lang==='nl'?['Open Instellingen','Tik op Apps en dan op Safari (oudere iPhone: direct op Safari)','Tik op Camera en kies Vraag of Sta toe','Kom terug en tik op Probeer opnieuw']:['Open Settings','Tap Apps, then Safari (older iPhone: Safari directly)','Tap Camera and choose Ask or Allow','Come back and tap Try again']);await run(host,"ga('home')")}
 for(const p of pages)assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 console.log(`PASS compact ${lang} ${width}: zes profielen, optionele terugcode, boodschap, sleutel, achtergrond, wakeLock, camera, geen netwerk`);
 for(const ctx of contexts)await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
