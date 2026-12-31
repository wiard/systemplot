// Zelfstandige lokale server; Puppeteer blijft buiten de app.
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
let old=true;
const previous=require('node:child_process').execFileSync('git',['show','5e5ab8971a0d3164a68a144acef68c66465d6866:index.html'],{encoding:'utf8'}).replaceAll('BagelFatOne-Regular.ttf','BagelFatOne-Regular.woff2').replaceAll("format('truetype')","format('woff2')");
const server=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname;
  const file=path.join(root,name==='/'?'index.html':name);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
  try{let data=name==='/index.html'||name==='/'?Buffer.from(old?previous:fs.readFileSync(file,'utf8')):fs.readFileSync(file);if(name==='/sw.js'&&old)data=Buffer.from(data.toString().replace(/VERSION = '\d+'/,"VERSION = '20'"));
    const mime={'.html':'text/html','.js':'application/javascript','.json':'application/manifest+json','.png':'image/png','.woff2':'font/woff2'};
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'text/plain','Cache-Control':'no-store'});res.end(data);
  }catch{res.writeHead(404).end()}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
let browser;try{browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox']});
for(const lang of ['nl','en'])for(const width of [390,1280])for(const mode of ['iphone','ipad','standalone','appleStandalone','android']){
 const ctx=await browser.createBrowserContext(),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.setViewport({width,height:width===390?844:900});
 await p.setUserAgent(mode==='android'?'Android':mode==='ipad'?'iPad':'iPhone');
 await p.evaluateOnNewDocument(({lang,mode})=>{
 Object.defineProperty(navigator,'language',{get:()=>lang});
 if(mode==='appleStandalone')Object.defineProperty(navigator,'standalone',{get:()=>true});
 if(mode==='standalone'){const original=window.matchMedia;window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true}:original.call(window,q)}
 },{lang,mode});
 await p.goto(url+'/#i=discard-this');
 assert.equal(await p.evaluate(()=>location.hash),'');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const install=['iphone','ipad'].includes(mode);
 assert.equal(await p.$$eval('#app ol li',els=>els.length),install?3:0);
 if(install){assert((await p.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'In de browser kan je groep verdwijnen.':'In the browser your group may disappear.'));
 await p.click('[data-a="taal"]');await p.click('[data-a="taal"]');
 await p.click('[data-v="you"]');}else await p.click('[data-v="you"]');
 await p.type('#alias','Telefoontest');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v="make"]');
 assert.equal(await p.$('.qr'),null);assert.equal(await p.evaluate(()=>localStorage.length),1);
 assert.equal(await p.$eval('#toast',e=>e.textContent),''); // Geen bewaarde uitnodiging na onboarding.
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForSelector('#unlock');
 await p.setOfflineMode(true);await p.reload();await p.waitForSelector('#unlock');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 await ctx.close();console.log(`PASS ${lang} ${width} ${mode}: route, fragment weg, onboarding, offline, console`);
}
const ctx=await browser.createBrowserContext(),p=await ctx.newPage();await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();
await p.click('[data-v=you]');await p.type('#alias','Cache20');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');await p.click('[data-v=make]');await p.type('#groupName','Groep uit cache 20');await p.click('#make button');await p.waitForSelector('#appointment');const stored=await p.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
const before=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {script:r.active.scriptURL,caches:await caches.keys()}});assert(before.caches.includes('tafel-offline-20'));
old=false;await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()});
await p.waitForSelector('#update:not([hidden])');
assert(await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return r.waiting?.state==='installed'&&!!r.active}));
await p.evaluate(()=>window.stillHere=true);await new Promise(r=>setTimeout(r,1000));assert(await p.evaluate(()=>window.stillHere));
assert((await p.evaluate(()=>caches.keys())).includes('tafel-offline-20'));
await Promise.all([p.waitForNavigation(),p.click('#update-button')]);
assert.equal(await p.evaluate(()=>window.stillHere),undefined);
assert.deepEqual(await p.evaluate(()=>caches.keys()),['tafel-offline-'+fs.readFileSync('sw.js','utf8').match(/VERSION = '(\d+)'/)[1]]);
const cached=await p.evaluate(async()=>{const c=await caches.open((await caches.keys())[0]);return (await c.keys()).map(r=>new URL(r.url).pathname)});
for(const file of ['/', '/index.html','/manifest.json','/lib/jsQR.js','/lib/qrcode.js','/fonts/Inter-latin.woff2','/icons/icon-192.png','/icons/icon-512.png'])assert(cached.includes(file),file);
assert.equal(await p.evaluate(()=>localStorage.getItem('tafel-opslag-2')),stored);await p.waitForSelector('#unlock');await p.type('#pass','twaalf-tekens-123');await p.click('#unlock button');await p.waitForSelector('[data-a=open]');assert((await p.$eval('#app',e=>e.textContent)).includes('Groep uit cache 20'));await p.setOfflineMode(true);await p.reload();await p.waitForSelector('#unlock');
console.log('PASS update: wacht tijdens gebruik, knop activeert en herlaadt, oude cache weg, offline herladen');await ctx.close();
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}})().catch(e=>{console.error(e);process.exitCode=1});
