// Start python3 -m http.server 8012. Puppeteer blijft buiten de app.
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const assert=require('node:assert/strict');
const URL=process.env.SYSTEMPLOT_URL||'http://localhost:8012';
(async()=>{const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});try{
for(const lang of ['nl','en'])for(const width of (process.env.SYSTEMPLOT_WIDTHS||'390,1280').split(',').map(Number)){
const contexts=await Promise.all([browser.createBrowserContext(),browser.createBrowserContext()]);const pages=await Promise.all(contexts.map(c=>c.newPage()));const errors=[],requests=[];
for(const p of pages){await p.setViewport({width,height:width===360?640:width===390?844:900,deviceScaleFactor:width===390?3:2});await p.evaluateOnNewDocument(l=>{Object.defineProperty(navigator,'language',{get:()=>l});const interval=window.setInterval;window.setInterval=(fn,ms,...args)=>{if(ms===240000)window.refreshInvite=fn;return interval(fn,ms,...args)};window.clockOffset=0;const now=Date.now;Date.now=()=>now()+window.clockOffset},lang);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('device'))errors.push(m.text())});p.on('request',r=>requests.push(r.url()));await p.goto(URL);}
const [a,b]=pages;await b.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
const readQR=p=>p.$eval('.qr svg',async svg=>{const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}),url=globalThis.URL.createObjectURL(blob),im=new Image();im.src=url;await im.decode();const c=document.createElement('canvas');c.width=1400;c.height=1400;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1400,1400);ctx.drawImage(im,0,0,1400,1400);globalThis.URL.revokeObjectURL(url);const d=ctx.getImageData(0,0,c.width,c.height);return jsQR(d.data,c.width,c.height).data});
// Toon de echte QR-pixels als camerastream; de productiecamera decodeert ze.
const cameraQR=async(p,file)=>{
 const data='data:image/png;base64,'+require('node:fs').readFileSync(file).toString('base64');
 await p.evaluate(async data=>{
 const image=new Image();image.src=data;await image.decode();
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1000;
 const ctx=canvas.getContext('2d');const paint=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,1000,1000);ctx.drawImage(image,100,100,800,800)};paint();
 let started=false;navigator.mediaDevices.getUserMedia=async()=>{started=true;const stream=canvas.captureStream(10);window.testTrack=stream.getTracks()[0];return stream};
 const redraw=setInterval(()=>{if(started&&document.body.dataset.screen!=='scan'){clearInterval(redraw);return}paint()},100);
 window.testCameraCanvas=canvas;
 },data);
};
const alter=(url,change)=>{const u=new globalThis.URL(url),kind=u.hash[1],raw=Buffer.from(u.hash.slice(3),'base64url'),p={g:'g-'+raw.subarray(0,16).toString('hex')};if(kind==='i')p.e=raw.readUIntBE(16,6);change(p);Buffer.from(p.g.slice(2),'hex').copy(raw,0);if(kind==='i')raw.writeUIntBE(p.e,16,6);return 'https://systemplot.com/#'+kind+'='+raw.toString('base64url')};
const inject=async(p,url)=>{await p.evaluate(u=>location.hash=new globalThis.URL(u).hash,url);await p.waitForFunction(()=>location.hash==='');await new Promise(r=>setTimeout(r,150))};
const click=(p,s)=>p.click(s),wait=(p,s)=>p.waitForSelector(s);
for(const [i,p] of pages.entries()){await click(p,'[data-v="you"]');await p.type('#alias',i?'Bravo':'Alpha');await p.type('#pass','twaalf-tekens-123');await click(p,'#you button');await wait(p,'[data-v="make"]');await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await wait(p,'#unlock');await p.type('#pass','twaalf-tekens-123');await click(p,'#unlock button');await wait(p,'[data-v="make"]');await p.setOfflineMode(true);}
await click(a,'[data-v="make"]');await a.type('#groupName','Proefgroep');await click(a,'#make button');await wait(a,'[data-a="invite"]');await a.type('#place','Bibliotheek');await a.type('#date','01012027');await a.$eval('#date',e=>e.value='2027-01-01');await a.type('#time','12:00');await click(a,'#appointment button');await wait(a,'#appointment button:not(:disabled)');await click(a,'[data-a="invite"]');await wait(a,'.qr svg');
const inviteURL=await readQR(a);console.log(`QR lengte: ${inviteURL.length}`);assert(inviteURL.length<500);
const beforeJoin=await b.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
await inject(b,alter(inviteURL,p=>p.e=Date.now()-1));assert.equal(await b.evaluate(()=>localStorage.getItem('tafel-opslag-2')),beforeJoin);
assert((await b.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'verlopen':'expired'));
const invite=await a.$eval('.qr',e=>e.outerHTML);assert(invite.includes('svg'));
await a.$eval('.qr',e=>e.scrollIntoView());await (await a.$('.qr')).screenshot({path:'/tmp/systemplot-invite.png'});
await cameraQR(b,'/tmp/systemplot-invite.png');await click(b,'[data-a="scan"]');await wait(b,'[data-a=showName]');assert((await b.$eval('#app',e=>e.textContent)).includes('Je bent binnen!')||(await b.$eval('#app',e=>e.textContent)).includes("You're in!"));
assert(/^[A-Za-z0-9_-]+$/.test(inviteURL.split('=')[1]));
await b.waitForSelector('.party');assert.equal(await b.$eval('.party .mascot',e=>getComputedStyle(e).animationName),'none');await b.screenshot({path:`/tmp/feest-${lang}-${width}-party.png`});await b.click('.party');await b.screenshot({path:`/tmp/feest-${lang}-${width}-return.png`});assert.equal(await b.$('.party'),null);
assert.equal(await b.$$eval('.photostrip .photo',e=>e.length),0);await b.click('[data-a=showName]');assert.equal(await b.$eval('body',e=>getComputedStyle(e).backgroundColor),'rgb(122, 43, 255)');assert((await b.$eval('h1',e=>e.textContent)).includes(lang==='nl'?'Laat dit aan':'Show this to'));
console.log('PASS eerste camerascan');const returnURL=await readQR(b);
// B heeft de oude uitnodiging al gescand; A ververst na 90 seconden.
await a.evaluate(()=>{window.clockOffset=90000;window.refreshInvite()});
assert.notEqual(await readQR(a),inviteURL);
// De oude terugcode wordt op zijn oorspronkelijke grens geweigerd, ondanks de nieuwe invite.
const beforeExpiry=await a.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
await a.evaluate(()=>window.clockOffset=300001);await inject(a,returnURL);
assert.equal(await a.evaluate(()=>localStorage.getItem('tafel-opslag-2')),beforeExpiry);
assert((await a.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'verlopen':'expired'));
console.log('PASS verversing en oorspronkelijke verlooptijd');await a.evaluate(()=>window.clockOffset=90000);


await (await b.$('.qr')).screenshot({path:'/tmp/systemplot-return.png'});
await cameraQR(a,'/tmp/systemplot-return.png');await click(a,'[data-a="scan"]');await wait(a,'[data-a="invite"]');await a.evaluate(()=>window.clockOffset=0);await a.waitForSelector('.party');await a.waitForSelector('.party',{hidden:true,timeout:2200});await a.screenshot({path:`/tmp/feest-${lang}-${width}-strip.png`});assert.equal(await a.$$eval('.photostrip .photo',e=>e.length),4);assert.equal(await a.evaluate(()=>testTrack.readyState),'ended');assert((await a.$eval('#app',e=>e.textContent)).includes('Bravo'));
await click(b,'[data-v="group"]');assert.equal(await b.$$eval('.photostrip .photo',e=>e.length),4);assert((await b.$eval('#app',e=>e.textContent)).includes('Alpha'));
assert.equal(await b.$eval('#place',e=>e.value),'Bibliotheek');
// Wijziging reist mee, oudere versie overschrijft niets.
await a.$eval('#place',e=>e.value='Park');await click(a,'#appointment button');await wait(a,'#appointment button:not(:disabled)');await click(a,'[data-a="invite"]');await wait(a,'.qr');const fresh=await readQR(a);await inject(b,fresh);await wait(b,'dialog');await b.click('dialog button[value=use]');await wait(b,'[data-a=showName]');await b.waitForSelector('.party');await b.click('.party');await click(b,'[data-v="group"]');assert.equal(await b.$eval('#place',e=>e.value),'Park');await inject(b,inviteURL);await wait(b,'dialog');await b.click('dialog button[value=keep]');await wait(b,'[data-a=showName]');await b.waitForSelector('.party');await b.click('.party');await click(b,'[data-v="group"]');assert.equal(await b.$eval('#place',e=>e.value),'Park');await click(a,'[data-v="group"]');
for(const p of pages){assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:`/tmp/scan-${lang}-${width}-${p===a?'A':'B'}.png`});assert(!(await p.evaluate(()=>localStorage.getItem('tafel-opslag-2'))).includes('Alpha'));}
// Nieuwe uitnodiging: een vreemde groep en het vorige eenmalige nummer worden geweigerd.
await click(a,'[data-a="invite"]');await wait(a,'.qr');
const beforeReject=await a.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
await inject(a,alter(returnURL,p=>p.g='g-'+ '0'.repeat(32)));assert((await a.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'deze groep':'this group'));
await inject(a,returnURL);assert((await a.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'niet herkend':'not recognized'));assert.equal(await a.evaluate(()=>localStorage.getItem('tafel-opslag-2')),beforeReject);
// Alleen camera: terug naar de uitnodiging bewaart de actieve QR.
await click(a,'[data-a="scan"]');assert.equal(await a.$('input[type=file]'),null);
await click(a,'[data-v="invite"]');assert(await a.$('.qr'));
// Na vijf minuten op de achtergrond gaat de app op slot.
await click(a,'[data-a="scan"]');
await a.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));const now=Date.now;Date.now=()=>now()+300001;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));Date.now=now});
await wait(a,'#unlock');await a.type('#pass','twaalf-tekens-123');await click(a,'#unlock button');await wait(a,'[data-v="make"]');await click(a,'[data-a="open"]');await wait(a,'[data-a="invite"]');
// Achtergrond sluit ook het tijdelijke uitnodigingsscherm.
await a.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});assert.equal(await a.$('.qr'),null);
// Gebruik echte hashroute met corrupte/ongeldige codes en controleer ongewijzigde opslag.
const before=await a.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
await a.evaluate(()=>location.hash='i=broken');await a.waitForFunction(()=>location.hash==='');assert.equal(await a.evaluate(()=>localStorage.getItem('tafel-opslag-2')),before);
// Achtergrondtijd deterministisch simuleren; visibilitychange voert de productiehandler uit.
await a.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));const now=Date.now;Date.now=()=>now()+300001;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));Date.now=now});await wait(a,'#unlock');
assert(requests.every(u=>!u.includes('#i=')&&!u.includes('#r=')));assert.deepEqual(errors,[]);
console.log(`PASS ${lang} ${width}: twee geïsoleerde profielen, offline QR via camerastream heen/terug, leden, opslag, hash, lock, console`);for(const c of contexts)await c.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
