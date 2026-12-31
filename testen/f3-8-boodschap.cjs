// python3 -m http.server 8000; SYSTEMPLOT_PUPPETEER=/pad/naar/puppeteer node testen/f3-8-boodschap.cjs
const assert=require('node:assert/strict'),fs=require('node:fs');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const source=fs.readFileSync('index.html','utf8');
const html=source.replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
const storage=p=>p.evaluate(()=>JSON.stringify({...localStorage}));
const setText=(p,id,text)=>p.$eval('#'+id,(e,text)=>{e.value=text;e.dispatchEvent(new Event('input',{bubbles:true}))},text);
const paste=async(p,text)=>{await run(p,"ga('paste')");await setText(p,'pasteBox',text);await run(p,'A.readNote()')};
const background=async(p,event)=>{
 if(event==='pagehide')await p.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 else await run(p,`(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));${event==='lock'?'hiddenAt=Date.now()-LOCK_AFTER-1;':''}delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))})()`);
};
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
 const contexts=await Promise.all([0,1,2].map(()=>browser.createBrowserContext()));
 const pages=await Promise.all(contexts.map(c=>c.newPage())),errors=[],requests=[];
 for(const [i,p] of pages.entries()){
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
 await p.evaluateOnNewDocument(l=>Object.defineProperty(navigator,'language',{get:()=>l}),lang);
 await p.setRequestInterception(true);p.on('request',r=>r.isNavigationRequest()?r.respond({status:200,contentType:'text/html',body:html}):r.continue());
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8000');
 await p.click('[data-v=you]');await p.type('#alias',['Alpha','Bravo','Removed'][i]);await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
 }
 const [a,b,c]=pages;
 await a.click('[data-v=make]');await a.type('#groupName','Proef <groep>');await a.click('#make button');await a.waitForSelector('#appointment');
 // Afzonderlijke identiteiten en opslag, met dezelfde groepssleutel zoals na QR-overdracht.
 const group=await run(a,'JSON.stringify({id:st.cur,k:st.k[st.cur],g:kringGegevens.get(st.cur)})');
 for(const p of [b,c])await run(p,`(async()=>{const x=JSON.parse(${JSON.stringify(group)});st.cur=x.id;st.k[x.id]=x.k;st.kies.push(x.id);kringGegevens.set(x.id,x.g);await save();ga('group')})()`);
 // Werkelijke sleutelvernieuwing: een verwijderd lid houdt seq 0 en de oude sleutel.
 await run(a,"(async()=>{const g={...kringGegevens.get(st.cur),seq:1};st.k[st.cur].kring=await kringPak(g);kringGegevens.set(st.cur,g);await save()})()");
 const renewed=await run(a,'JSON.stringify({k:st.k[st.cur],g:kringGegevens.get(st.cur)})');
 await run(b,`(async()=>{const x=JSON.parse(${JSON.stringify(renewed)});st.k[st.cur]=x.k;kringGegevens.set(st.cur,x.g);await save()})()`);
 for(const p of pages){await p.evaluate(()=>document.fonts.ready);p.on('request',r=>requests.push(r.url()));await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text},configurable:true}))}
 const before=await Promise.all(pages.map(storage));
 await a.click('[data-v=message]');assert.equal(await a.$eval('#messageRemaining',e=>e.textContent),'500');
 assert((await a.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'Iedereen in je groep':'Everyone in your group'));
 await a.click('[data-a=encryptMessage]');assert.equal(await a.$eval('#toast',e=>e.textContent),lang==='nl'?'Schrijf eerst een boodschap.':'Write a message first.');
 const text='Proef 🔒 🕷️\n<img src=x onerror=alert(1)> & https://example.com';
 await setText(a,'messageBox',text);assert.equal(await a.$eval('#messageRemaining',e=>e.textContent),String(500-text.length));
 await run(a,'A.encryptMessage()');const message=await a.$eval('#messageOutput',e=>e.value);
 assert(/^[A-Za-z0-9_-]+$/.test(message));assert.equal((Buffer.from(message,'base64url').length-28)%256,0);
 await a.click('[data-a=copyMessage]');assert.equal(await a.evaluate(()=>window.copied),message);
 await a.click('#messageOutput');assert(await a.$eval('#messageOutput',e=>e.selectionEnd===e.value.length));
 assert.notEqual(await run(a,`makeMessage(st.cur,${JSON.stringify(text)})`),message);
 // Besluit 20: boodschappen gebruiken dezelfde vaste envelop als briefjes.
 assert.equal(await run(a,`(async()=>{const p=from64(${JSON.stringify(message)}.replace(/-/g,'+').replace(/_/g,'/')),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},await noteKey(st.k[st.cur].kring.sleutel),p.slice(12));return JSON.parse(new TextDecoder().decode(new Uint8Array(plain,2,new DataView(plain).getUint16(0)))).message})()`),text);
 assert.equal(await run(a,`readNote(${JSON.stringify(message)}).then(r=>r.message)`),text);
 await a.screenshot({path:`/tmp/f38-${lang}-${width}-write.png`,fullPage:true});
 await paste(b,'Hier is de boodschap:\n'+message+'\nTot dan');
 assert.equal(await b.$eval('#messageBody',e=>e.textContent),text);
 assert.equal(await b.$eval('#messageHeading',e=>e.textContent),(lang==='nl'?'Uit ':'From ')+'Proef <groep>');
 assert.equal(await b.$('#messageBody img, #messageBody a'),null);
 assert(!(await b.$eval('#app',e=>e.textContent)).includes('Alpha'));
 assert(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await b.screenshot({path:`/tmp/f38-${lang}-${width}-read.png`,fullPage:true});
 for(const bad of [message,message.slice(0,-5),message.slice(0,20)+(message[20]==='A'?'B':'A')+message.slice(21),'bad!']){
 const p=bad===message?c:b;await paste(p,bad);assert.equal(await p.$eval('#toast',e=>e.textContent),lang==='nl'?'Dit briefje is niet voor jouw groepen.':'This note is not for your groups.');assert.equal(await p.$('#messageBody'),null);
 }
 const max='🔒'.repeat(250);await run(a,"ga('message')");await setText(a,'messageBox',max);assert.equal(await a.$eval('#messageRemaining',e=>e.textContent),'0');
 await run(a,'A.encryptMessage()');await paste(b,await a.$eval('#messageOutput',e=>e.value));assert.equal(await b.$eval('#messageBody',e=>e.textContent),max);
 assert(await run(a,"makeMessage(st.cur,'x'.repeat(501)).then(()=>false,()=>true)"));
 const note=await run(a,'makeNote(st.cur)');assert(await run(a,`readMessage(${JSON.stringify(note)}).then(()=>false,()=>true)`));
 await paste(b,note);assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Deze afspraak heb je al.':'You already have this appointment.');
 // Ook oude DOM-referenties zijn gewist na vertrek, achtergrond, pagehide en vergrendeling.
 for(const event of ['leave','visibilitychange','pagehide','lock']){
 await run(a,"ga('message')");await setText(a,'messageBox',text);await run(a,'A.encryptMessage()');
 await a.evaluate(()=>window.oldFields=[document.querySelector('#messageBox'),document.querySelector('#messageOutput')]);
 await paste(b,message);await b.evaluate(()=>window.oldRead=[document.querySelector('#messageBody'),document.querySelector('#messageHeading')]);
 if(event==='leave'){await a.click('[data-v=group]');await b.click('[data-v=home]')}else{await background(a,event);await background(b,event)}
 assert.deepEqual(await a.evaluate(()=>oldFields.map(e=>e.value)),['','']);assert.deepEqual(await b.evaluate(()=>oldRead.map(e=>e.textContent)),['','']);
 if(event==='lock')for(const p of [a,b]){assert(await p.$('#unlock'));await p.type('#pass','twaalf-tekens-123');await p.click('#unlock button');await p.waitForSelector('[data-a=open]');await p.click('[data-a=open]')}
 }
 // Vertraagde crypto mag het scherm na navigatie of achtergrond niet opnieuw vullen.
 for(const event of ['leave','pagehide'])for(const kind of ['encrypt','decrypt']){
 await run(a,kind==='encrypt'?"ga('message')":"ga('paste')");await setText(a,kind==='encrypt'?'messageBox':'pasteBox',kind==='encrypt'?text:message);
 await run(a,`(()=>{const original=crypto.subtle.${kind}.bind(crypto.subtle);window.cryptoOriginal=original;crypto.subtle.${kind}=(...args)=>new Promise(resolve=>{window.finishCrypto=()=>resolve(original(...args))});window.pendingAction=A.${kind==='encrypt'?'encryptMessage':'readNote'}()})()`);
 await a.waitForFunction(()=>typeof window.finishCrypto==='function');
 if(event==='leave')await run(a,"ga('group')");else await background(a,event);
 await a.evaluate(kind=>{crypto.subtle[kind]=window.cryptoOriginal;window.finishCrypto();delete window.finishCrypto},kind);
 await a.evaluate(()=>window.pendingAction);assert.equal(await a.$('#messageBody'),null);assert.equal(await a.$('#messageOutput'),null);
 }
 assert.deepEqual(await Promise.all(pages.map(storage)),before);assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log(`PASS ${lang} ${width}: boodschap, sleutelvernieuwing, padding, doelscheiding, emoji, HTML, briefjes, limiet, wissen, lock, crypto-races, opslag, netwerk en console`);
 for(const ctx of contexts)await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
