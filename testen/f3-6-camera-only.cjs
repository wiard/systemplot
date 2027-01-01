// Start een lokale server; Puppeteer blijft buiten de app.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const url=process.env.SYSTEMPLOT_URL||'http://localhost:8000';
const baseline=execFileSync('git',['show','1a3af40:index.html'],{encoding:'utf8'}).replaceAll('BagelFatOne-Regular.ttf','BagelFatOne-Regular.woff2').replaceAll("format('truetype')","format('woff2')");
const current=fs.readFileSync('index.html','utf8');
// De zes stoelen en stickerbadge hebben eigen regressies. Overige schermen, mascotteposes en feestvormgeving blijven exact behouden.
// Het plakscherm (F3-7D) en de losse sleutelactie (F3-11b) hebben eigen regels.
const css=html=>html.match(/<style>([\s\S]*?)<\/style>/)[1];
assert.equal(css(current).replace(/^\.members \.card\{[^\n]*\}/m,'.members .card{position:relative;margin:0}').replace(/^\.members \.empty-seat\{[^\n]*\}\n/m,'').replace(/^\.seed-badge\{[^\n]*\}\n/m,'').replace(/^select\{[^\n]*\}\n/m,'').replace(/^#pasteBox\{[^\n]*\}\n/m,'').replace(/^\.group-key\{[^\n]*\}\n/m,''),css(baseline).replace('body[data-screen=scan],body[data-screen=invite],body[data-screen=return]','body[data-screen=scan],body[data-screen=invite]').replace('body[data-screen=settings],','body[data-screen=return],body[data-screen=settings],'));
for(const name of ['start','you','make','backup','lock']){
 const screen=html=>html.split('\n').find(line=>line.startsWith(name+':'));
 assert.equal(screen(current),name==='home'?screen(baseline).replace("${button('scan','scan')}","${button('scan','scan')}${button('readSecret','pasteNote')}"):screen(baseline),name);
}
// Het restore-scherm heeft vanaf versie 14 de expliciet gevraagde waarschuwing.
assert(current.includes("<small>${t('restoreWarning')}</small>"));
assert.equal(current.slice(current.indexOf('const mascot='),current.indexOf('const S={')),baseline.slice(baseline.indexOf('const mascot='),baseline.indexOf('const S={')));
console.log('PASS ongewijzigde schermtemplates, CSS, vier poses, confetti en fotostrip');
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
 const context=await browser.createBrowserContext(),p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
 await p.evaluateOnNewDocument(l=>{Object.defineProperty(navigator,'language',{get:()=>l});
 const interval=window.setInterval,clear=window.clearInterval;window.inviteIntervals=new Set();window.inviteCalls=0;
 window.setInterval=(fn,ms,...args)=>{const id=interval(fn,ms,...args);if(ms===240000){window.inviteIntervals.add(id);window.inviteTick=()=>{window.inviteCalls++;fn()}}return id};
 window.clearInterval=id=>{window.inviteIntervals.delete(id);clear(id)};
 },lang);
 let old=true;await p.setRequestInterception(true);p.on('request',r=>{if(old&&r.isNavigationRequest())r.respond({status:200,contentType:'text/html',body:baseline.replaceAll('icons/tafel-','icons/icon-')});else r.continue()});
 await p.goto(url);await p.click('[data-v=you]');await p.type('#alias','Upgrade');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');await p.click('[data-v=make]');await p.type('#groupName','Groep uit versie 12');await p.click('#make button');await p.waitForSelector('#appointment');
 const saved=await p.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
 await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`/tmp/f36-v12-${lang}-${width}-group.png`,fullPage:true});
 old=false;await p.reload();await p.waitForSelector('#unlock');assert.equal(await p.evaluate(()=>localStorage.getItem('tafel-opslag-2')),saved);
 await p.type('#pass','twaalf-tekens-123');await p.click('#unlock button');await p.waitForSelector('[data-a=open]');assert((await p.$eval('#app',e=>e.textContent)).includes('Groep uit versie 12'));
 await p.click('[data-a=open]');assert(await p.$eval('.members',e=>e.nextElementSibling.textContent.includes('enough')||e.nextElementSibling.textContent.includes('genoeg')));
 assert(await p.$('[data-a=invite]'));assert(await p.$eval('[data-a=invite]',e=>!!(e.compareDocumentPosition(document.querySelector('#appointment'))&Node.DOCUMENT_POSITION_FOLLOWING)));
 await p.screenshot({path:`/tmp/f36-v13-${lang}-${width}-group.png`,fullPage:true});
 await p.click('[data-a=invite]');assert.equal(await p.$eval('body',e=>getComputedStyle(e).backgroundColor),'rgb(59, 77, 255)');
 assert((await p.$eval('h1',e=>e.textContent)).includes(lang==='nl'?'Laat iedereen dit scannen':'Let everyone scan this'));
 assert.equal(await p.$eval('[data-a=scan]',e=>e.textContent),lang==='nl'?'Scan':'Scan');
 const qr=await p.$eval('.qr',e=>e.innerHTML);assert.equal(await p.evaluate(()=>inviteIntervals.size),1);
 await p.evaluate(()=>window.inviteTick());assert.notEqual(await p.$eval('.qr',e=>e.innerHTML),qr);assert.equal(await p.evaluate(()=>inviteIntervals.size),1);
 await p.screenshot({path:`/tmp/f36-v13-${lang}-${width}-invite.png`,fullPage:true});
 await p.click('[data-a=scan]');assert.equal(await p.evaluate(()=>inviteIntervals.size),0);assert.equal(await p.$('input[type=file]'),null);
 await p.waitForFunction(()=>document.querySelector('#scan-status').textContent.length>0);
 assert.equal(await p.$$eval('#scan-status ol li',e=>e.length),3);assert(await p.$('[data-a=retryCamera]'));
 await p.click('[data-v=invite]');assert.equal(await p.evaluate(()=>inviteIntervals.size),1);
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await p.evaluate(()=>inviteIntervals.size),0);assert(await p.$('.qr'));await p.evaluate(()=>{Object.defineProperty(document,'hidden',{get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await p.click('[data-v=group]');
 await p.click('[data-v=home]');await p.click('[data-v=settings]');assert.equal(await p.$('code'),null);assert((await p.$eval('#app',e=>e.textContent)).includes('0.1.4'));
 await p.screenshot({path:`/tmp/f36-v13-${lang}-${width}-settings.png`,fullPage:true});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 console.log(`PASS ${lang} ${width}: echte v12-opslag geopend, camera-uitleg, knopvolgorde, kop/kleur, interval start/stop, instellingen, console`);await context.close();
}
for(const n of [192,512]){const data=fs.readFileSync(`icons/icon-${n}.png`);assert.equal(data.readUInt32BE(16),n);assert.equal(data.readUInt32BE(20),n)}
console.log('PASS PNG-afmetingen 192 en 512');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
