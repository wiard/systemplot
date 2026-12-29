// Vereist Puppeteer buiten deze statische app. Start eerst de lokale webserver.
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER || 'puppeteer');
const assert=require('node:assert/strict');
(async()=>{const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH || undefined,args:['--no-sandbox']});
try{for(const lang of ['nl','en'])for(const width of [390,1280]){
const context=await browser.createBrowserContext();const page=await context.newPage();await page.setViewport({width,height:width===390?844:900});await page.evaluateOnNewDocument(l=>Object.defineProperty(navigator,'language',{get:()=>l}),lang);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto(process.env.SYSTEMPLOT_URL || 'http://localhost:8000');
const click=async selector=>{await page.click(selector)};
const wait=async s=>page.waitForSelector(s);
const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow');
await fits();await click('[data-v="you"]');await page.type('#alias','Testpersoon');await page.type('#pass','twaalf-tekens-123');await click('#you button');await wait('[data-v="make"]');await fits();
await click('[data-v="make"]');await page.type('#groupName','<img src=x onerror=alert(1)>');await click('#make button');await wait('.group-symbol');await fits();assert.equal(await page.$('h1 img'),null);await click('[data-v="home"]');await click('[data-v="make"]');await page.type('#groupName','Tweede groep');await click('#make button');await wait('.group-symbol');await click('[data-v="home"]');assert.equal((await page.$$('.card')).length,2);
assert(!(await page.evaluate(()=>localStorage.getItem('tafel-opslag-2'))).includes('Testpersoon'));
await click('[data-v="settings"]');await fits();await click('[data-v="backup"]');await page.type('#backupPass','reserve-wachtzin-123');await click('#backup button');await wait('a[download]');const backup=await page.$eval('a[download]',async a=>await(await fetch(a.href)).text());await click('[data-v="settings"]');
await page.reload();await wait('#unlock');await page.type('#pass','verkeerde-code-123');await click('#unlock button');await page.waitForFunction(()=>document.querySelector('#status')?.textContent.length>0);await page.$eval('#pass',e=>e.value='');await page.type('#pass','twaalf-tekens-123');await click('#unlock button');await wait('[data-v="settings"]');assert.equal((await page.$$('.card')).length,2);
await click('[data-v="settings"]');page.once('dialog',d=>d.accept());await click('[data-a="erase"]');await wait('[data-v="you"]');assert.equal(await page.evaluate(()=>localStorage.getItem('tafel-opslag-2')),null);
await click('[data-v="you"]');await page.type('#alias','Herstel');await page.type('#pass','nieuwe-code-123');await click('#you button');await wait('[data-v="settings"]');await click('[data-v="settings"]');await click('[data-v="restore"]');const input=await page.$('#file');const fs=require('node:fs');fs.writeFileSync('/tmp/systemplot-test-backup.json',backup);await input.uploadFile('/tmp/systemplot-test-backup.json');await page.type('#backupPass','reserve-wachtzin-123');await click('#restore button');await page.waitForFunction(()=>!document.querySelector('#restore'));await wait('[data-v="settings"]');assert.equal((await page.$$('.card')).length,2);await fits();assert.deepEqual(errors,[]);await page.screenshot({path:`/tmp/systemplot-${lang}-${width}.png`});console.log(`PASS ${lang} ${width}: onboarding, two groups, escaping, encrypted storage, lock, wrong passcode, backup/erase/restore, overflow, console`);await context.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
