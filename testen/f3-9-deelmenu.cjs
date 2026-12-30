// Lokale server en een externe Puppeteer-installatie, zoals de overige browsertests.
const assert=require('node:assert/strict'),fs=require('node:fs');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const html=fs.readFileSync('index.html','utf8').replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
 const context=await browser.createBrowserContext(),p=await context.newPage(),errors=[],requests=[];
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
 await p.evaluateOnNewDocument(l=>{Object.defineProperty(navigator,'language',{get:()=>l});Object.defineProperty(navigator,'share',{configurable:true,value:undefined})},lang);
 await p.setRequestInterception(true);p.on('request',r=>r.isNavigationRequest()?r.respond({status:200,contentType:'text/html',body:html}):r.continue());
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8000');await p.click('[data-v=you]');await p.type('#alias','Proef');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
 assert.equal(await p.$('[data-a=pasteNote]'),null);
 await p.click('[data-v=make]');await p.type('#groupName','Proefgroep');await p.click('#make button');await p.waitForSelector('#appointment');await run(p,"ga('home')"); assert.equal(await p.$eval('[data-a=pasteNote]',e=>e.textContent),lang==='nl'?'Lees iets geheims':'Read something secret');await run(p,"ga('group')");await p.evaluate(()=>document.fonts.ready);p.on('request',r=>requests.push(r.url()));
 for(const supported of [false,true])for(const kind of ['note','message']){
 await p.evaluate(supported=>{window.shared=[];Object.defineProperty(navigator,'share',{configurable:true,value:supported?async data=>{window.shared.push({data,active:navigator.userActivation.isActive});if(window.shareFailure)throw new DOMException('test',window.shareFailure)}:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copied=text}})},supported);
 if(kind==='note')await run(p,'A.makeNote()');else{await run(p,"ga('message')");await p.type('#messageBox','Geheime proef');assert.equal(await p.$eval('#messageResult',e=>e.hidden),true);await p.click('[data-a=encryptMessage]');await p.waitForFunction(()=>!document.querySelector('#messageResult').hidden)}
 const action=kind==='note'?'shareNote':'shareMessage',copy=kind==='note'?'copyNote':'copyMessage',field=kind==='note'?'noteText':'messageOutput';
 const value=await p.$eval('#'+field,e=>e.value);assert.deepEqual(await p.evaluate(()=>shared),[]);
 assert.equal(!!await p.$('[data-a='+action+']'),supported);
 const help=lang==='nl'?'Systemplot verstuurt niets zelf. Kies WhatsApp, mail of iets anders. De ander plakt de tekst in Systemplot.':"Systemplot doesn't send anything itself. Pick WhatsApp, mail or anything else. They paste the text into Systemplot.";
 assert.equal((await p.$eval('#app',e=>e.textContent)).includes(help),supported);
 if(supported){
 assert.equal(await p.$eval('[data-a='+action+']',e=>e.textContent),lang==='nl'?'Verstuur via…':'Send via…');
 assert(await p.$eval('[data-a='+action+']',(e,copy)=>e.classList.contains('pri')&&e.nextElementSibling.dataset.a===copy,copy));
 await p.click('[data-a='+action+']');assert.deepEqual(await p.evaluate(()=>shared),[{data:{text:value},active:true}]);
 await p.evaluate(()=>{window.shareFailure='AbortError';document.querySelector('#toast').textContent=''});await p.click('[data-a='+action+']');assert.equal(await p.$eval('#toast',e=>e.textContent),'');
 await p.evaluate(()=>window.shareFailure='NotAllowedError');await p.click('[data-a='+action+']');assert.equal(await p.$eval('#toast',e=>e.textContent),await run(p,"t('error')"));await p.evaluate(()=>delete window.shareFailure);
 }
 await p.click('[data-a='+copy+']');assert.equal(await p.evaluate(()=>copied),value);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.screenshot({path:`/tmp/f39-${lang}-${width}-${kind}-${supported}.png`,fullPage:true});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);await context.close();console.log(`PASS deelmenu ${lang} ${width}: beschikbaarheid, tekst, klik, annulering, fout, kopiëren, netwerk`);
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
