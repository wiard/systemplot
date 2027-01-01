// python3 -m http.server 8000; SYSTEMPLOT_PUPPETEER=/pad/naar/puppeteer node testen/f3-7b-briefje.cjs
const assert=require('node:assert/strict'),fs=require('node:fs');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const source=fs.readFileSync('index.html','utf8');
assert(!source.includes('navigator.clipboard.readText('));
// Alleen het testdocument krijgt toegang tot de bestaande functies, nooit de app op schijf.
const html=source.replace('}</script></body>', ';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
const saved=p=>p.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
const qr=async p=>{if(await p.$('[data-a=showName]'))await run(p,'A.showName()');return p.$eval('.qr svg',async svg=>{const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}),u=URL.createObjectURL(blob),im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=1400;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1400,1400);ctx.drawImage(im,0,0,1400,1400);URL.revokeObjectURL(u);const d=ctx.getImageData(0,0,1400,1400);return jsQR(d.data,1400,1400).data})};
const scan=(p,u)=>run(p,`processCode(${JSON.stringify(u)})`);
const names=p=>run(p,'st.k[st.cur].leden.map(m=>m.alias).sort()');
const snap=p=>run(p,'JSON.stringify({st,g:[...kringGegevens]})');
const restore=(p,x)=>run(p,`(()=>{const x=JSON.parse(${JSON.stringify(x)});st=x.st;kringGegevens=new Map(x.g);clearQR();st.s='group';draw()})()`);
const answer=async(p,yes,contains)=>{await p.waitForSelector('dialog[aria-labelledby="confirm-title"]');const text=await p.$eval('dialog[aria-labelledby="confirm-title"] p',e=>e.textContent);assert(text.includes(contains),text);await p.click(`dialog button[value="${yes?'yes':'no'}"]`);await p.waitForFunction(()=>!document.querySelector('dialog[aria-labelledby="confirm-title"]'))};
const choice=(p,yes)=>p.evaluate(yes=>{window.choiceDone=new Promise(resolve=>{const check=()=>{const d=document.querySelector('dialog[aria-labelledby="appointment-choice-title"]');if(!d)return;observer.disconnect();window.choiceText=d.textContent;d.querySelector(`button[value="${yes?'use':'keep'}"]`).click();resolve()};const observer=new MutationObserver(check);observer.observe(document.body,{childList:true});check()})},yes);
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
 const contexts=await Promise.all([0,1,2].map(()=>browser.createBrowserContext()));const pages=await Promise.all(contexts.map(c=>c.newPage()));const errors=[],requests=[];
 for(const [i,p] of pages.entries()){
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);
 await p.evaluateOnNewDocument(l=>Object.defineProperty(navigator,'language',{get:()=>l}),lang);
 await p.setRequestInterception(true);p.on('request',r=>r.isNavigationRequest()?r.respond({status:200,contentType:'text/html',body:html}):r.continue());
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8000');
 await p.click('[data-v=you]');await p.type('#alias',['Alpha','Bravo','<img src=x onerror=alert(1)>'][i]);await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
 }
 const [a,b,c]=pages,C='<img src=x onerror=alert(1)>';
 await a.click('[data-v=make]');await a.type('#groupName','Proefgroep');await a.click('#make button');await a.waitForSelector('#appointment');
 const connect=async(host,guest)=>{await run(host,'A.invite()');await scan(guest,await qr(host));await scan(host,await qr(guest));await run(guest,"ga('group')");await run(host,'dismissParty()')};
 await connect(a,b);await connect(a,c);await connect(b,c);
 for(const p of pages)assert.deepEqual(await names(p),['Alpha','Bravo',C].sort());
 const original=await Promise.all(pages.map(snap));await run(c,'A.invite()');const old=await qr(c);
 for(const p of pages)p.on('request',r=>requests.push(r.url()));
 // Annuleren en een mislukte opslag laten zowel geheugen als opslag ongemoeid.
 const before=await saved(a),state=await snap(a);const cancelPromise=a.click('[data-a=removeMember]:last-of-type');await answer(a,false,C);await cancelPromise;assert.equal(await saved(a),before);assert.equal(await snap(a),state);
 await run(a,"window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='tafel-opslag-2')throw Error('quota');return window.originalSet.call(this,k,v)}");const failPromise=a.click('[data-a=removeMember]:last-of-type');await answer(a,true,C);await failPromise;await a.waitForFunction(()=>document.querySelector('#toast').classList.contains('on'));assert.equal(await saved(a),before);assert.equal(await snap(a),state);await run(a,'Storage.prototype.setItem=window.originalSet');
 const removePromise=a.click('[data-a=removeMember]:last-of-type');await answer(a,true,C);await removePromise;await a.waitForSelector('.qr');assert((await a.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'Laat iedereen':'Let everyone'));assert.deepEqual(await names(a),['Alpha','Bravo']);assert.deepEqual(await run(a,'Object.keys(st.k[st.cur]).sort()'),['kring','leden']);assert.equal(await run(a,'kringGegevens.get(st.cur).seq'),1);const fresh=await qr(a);
 const bBefore=await saved(b);const scanReject=scan(b,fresh);await answer(b,false,lang==='nl'?'Overnemen?':'Accept?');await scanReject;assert.equal(await saved(b),bBefore);
 const adoption=scan(b,fresh);await answer(b,true,lang==='nl'?'Overnemen?':'Accept?');await b.waitForSelector('dialog[aria-labelledby="member-choice-title"]');await b.screenshot({path:`/tmp/f37-${lang}-${width}-members.png`});assert((await b.$eval('dialog',e=>e.textContent)).includes(lang==='nl'?'Wie hoort':'Who is'));assert(await b.$eval('dialog input[data-member="1"]',e=>e.disabled));await b.click('dialog input[data-member="2"]');await b.click('dialog button');await adoption;assert.deepEqual(await names(b),['Alpha','Bravo']);await scan(a,await qr(b));
 for(const p of [a,b]){const before=await saved(p);await scan(p,old);assert((await p.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'oude sleutel':'old key'));assert.equal(await saved(p),before)}
 // Briefjes na sleutelvernieuwing: A/B hebben de nieuwe sleutel, C niet.
 const openPaste=async p=>{await run(p,"ga('home')");await p.click('[data-a=pasteNote]');await p.waitForSelector('#pasteBox')};
 const paste=async(p,text)=>{if(!await p.$('#pasteBox'))await openPaste(p);await p.$eval('#pasteBox',(e,text)=>e.value=text,text);await run(p,'(()=>{const action=A.readNote;A.readNote=()=>{A.readNote=action;return window.readCompletion=action()}})()');await p.click('[data-a=readNote]');await p.evaluate(()=>window.readCompletion)};
 for(const p of pages)await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:()=>{throw Error('Clipboard read forbidden')},writeText:async value=>{window.copiedNote=value}}}));
 await openPaste(b);assert((await b.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'Houd je vinger op het vak en kies Plak.':'Press and hold the box, then choose Paste.'));
 await paste(b,'  \n ');assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Plak eerst een briefje.':'Paste a note first.');
 assert(await b.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 for(const event of ['leave','visibilitychange','pagehide']){
 await openPaste(b);await b.type('#pasteBox','Gevoelige tekst');await b.evaluate(()=>window.previousPasteBox=document.querySelector('#pasteBox'));
 if(event==='leave')await b.click('[data-a=ga][data-v=home]');
 else if(event==='visibilitychange')await b.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
 else await b.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 assert.equal(await b.evaluate(()=>window.previousPasteBox.value),'');await openPaste(b);assert.equal(await b.$eval('#pasteBox',e=>e.value),'');
 }
 await b.screenshot({path:`/tmp/f37d-${lang}-${width}-paste.png`,fullPage:true});
 const update=async(p,place)=>run(p,`(async()=>{const gid=st.cur,g=kringGegevens.get(gid),updated={...g,afspraak:{...g.afspraak,versie:g.afspraak.versie+1,plek:${JSON.stringify(place)}}};st.k[gid].kring=await kringPak(updated,st.k[gid].kring.sleutel);kringGegevens.set(gid,updated);await save()})()`);
 const xss='<img src=x onerror=alert(1)>';
 await run(a,"Object.assign(kringGegevens.get(st.cur).afspraak,{datum:'2027-01-02',tijd:'19:30',terugval:true})");
 await update(a,xss);await run(a,'A.makeNote()');await a.waitForSelector('#noteText');
 const note=await a.$eval('#noteText',e=>e.value);assert(/^[A-Za-z0-9_-]+$/.test(note));assert.equal((Buffer.from(note,'base64url').length-28)%256,0);
 await a.screenshot({path:`/tmp/f37b-${lang}-${width}-note.png`,fullPage:true});assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert((await a.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'ziet wel naar wie':'sees who gets it'));
 await a.click('#noteText');assert(await a.$eval('#noteText',e=>e.selectionEnd===e.value.length));
 let duplicateConfirms=0;const countDuplicate=()=>duplicateConfirms++;a.on('dialog',countDuplicate);await paste(a,note);a.off('dialog',countDuplicate);assert.equal(duplicateConfirms,0);assert.equal(await a.$eval('#toast',e=>e.textContent),lang==='nl'?'Deze afspraak heb je al.':'You already have this appointment.');await run(a,'A.makeNote()');await a.click('[data-a=copyNote]');assert.equal(await a.evaluate(()=>window.copiedNote),await a.$eval('#noteText',e=>e.value));
 await openPaste(b);const beforePaste=await saved(b),beforeState=await snap(b);
 const declined=paste(b,note);await b.waitForSelector('dialog[open]');await b.screenshot({path:`/tmp/f310-${lang}-${width}-choice.png`});assert(await b.$eval('dialog',e=>e.scrollWidth<=e.clientWidth));await b.click('dialog button[value=keep]');await declined;assert.equal(await saved(b),beforePaste);assert.equal(await snap(b),beforeState);
 const expected=await run(a,"(()=>{const g=kringGegevens.get(st.cur),a=g.afspraak;return [g.naam,a.plek,a.datum,a.tijd,a.terugval?t('fallback'):'']})()");
 await choice(b,true);
 await paste(b,'Hier is het briefje:\n'+note+'\nTot dan!');for(const field of expected)assert((await b.evaluate(()=>window.choiceText)).includes(field));assert.equal(await run(b,'kringGegevens.get(st.cur).afspraak.plek'),xss);assert.equal(await b.$eval('#place',e=>e.value),xss);assert.equal(await b.$('img'),null);
 await openPaste(c);const cBefore=await snap(c);await paste(c,note);assert.equal(await snap(c),cBefore);assert((await c.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'niet voor jouw groepen':'not for your groups'));
 for(const damaged of [note+'\n'+'A'.repeat(note.length+1),'bad!',note.slice(0,-5),note.slice(0,20)+(note[20]==='A'?'B':'A')+note.slice(21)]){await paste(b,damaged);assert((await b.$eval('#toast',e=>e.textContent)).includes(lang==='nl'?'niet voor jouw groepen':'not for your groups'))}
 await update(b,'Terug');const newerState=await snap(b),newerSaved=await saved(b);await choice(b,false);await paste(b,note);assert.equal(await snap(b),newerState);assert.equal(await saved(b),newerSaved);
 const back=await run(b,'makeNote(st.cur)');await choice(a,true);await paste(a,back);assert.equal(await run(a,'kringGegevens.get(st.cur).afspraak.plek'),'Terug');
 // Gelijke versies met verschillende inhoud: weigeren en vervolgens overnemen.
 await run(a,`Object.assign(kringGegevens.get(st.cur).afspraak,{plek:'Conflict',versie:${await run(b,'kringGegevens.get(st.cur).afspraak.versie')}})`);const tieNote=await run(a,'makeNote(st.cur)');
 await choice(b,false);await paste(b,tieNote);assert.equal(await run(b,'kringGegevens.get(st.cur).afspraak.plek'),'Terug');
 await choice(b,true);await paste(b,tieNote);assert.equal(await run(b,'kringGegevens.get(st.cur).afspraak.plek'),'Conflict');
 // Werkelijke bewaarknop: vijf wijzigingen bij B, één bij A, herhaald bewaren blijft gelijk.
 const beforeScenario=await Promise.all([snap(a),snap(b)]);
 const seq=p=>run(p,'kringGegevens.get(st.cur).afspraak.versie');
 const setAppointment=async(p,version,place)=>run(p,`(async()=>{const g=kringGegevens.get(st.cur);g.afspraak={versie:${version},plek:${JSON.stringify(place)},datum:'2027-01-02',tijd:'19:30',terugval:true};st.k[st.cur].kring=await kringPak(g,st.k[st.cur].kring.sleutel);await save();ga('group')})()`);
 const savePlace=async(p,place)=>{await p.$eval('#place',(e,v)=>e.value=v,place);await p.click('#appointment button');await p.waitForSelector('#appointment button:not(:disabled)')};
 for(const p of [a,b])await setAppointment(p,0,'');
 for(let i=1;i<=5;i++)await savePlace(b,'B'+i);
 await savePlace(a,'A1');assert.equal(await seq(a),1);assert.equal(await seq(b),5);
 for(let i=0;i<5;i++)await savePlace(b,'B5');assert.equal(await seq(b),5);
 await choice(b,true);await paste(b,await run(a,'makeNote(st.cur)'));assert.equal(await seq(b),6);
 await run(a,"ga('group')");await savePlace(a,'A2');assert.equal(await seq(a),2);
 await choice(b,true);await paste(b,await run(a,'makeNote(st.cur)'));assert.equal(await seq(b),7);
 // Identieke inhoud bij lagere, gelijke en hogere nummers verandert niets.
 for(const version of [1,7,20]){
 await setAppointment(a,version,'A2');await openPaste(b);const state=await snap(b),disk=await saved(b);
 await paste(b,await run(a,'makeNote(st.cur)'));assert.equal(await snap(b),state);assert.equal(await saved(b),disk);
 assert.equal(await b.$('dialog'),null);assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Deze afspraak heb je al.':'You already have this appointment.');assert(await b.$eval('#toast',e=>e.classList.contains('on')));
 }
 // Ook een identieke scan houdt de lokale versie en toont uitsluitend de afspraakmelding.
 for(const version of [1,7,20]){
 await setAppointment(a,version,'A2');await run(a,'A.invite()');await scan(b,await qr(a));
 assert.equal(await seq(b),7);assert.equal(await b.$('dialog'),null);
 assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Deze afspraak heb je al.':'You already have this appointment.');assert(await b.$eval('#toast',e=>e.classList.contains('on')));
 }
 // Scannen met dezelfde sleutel: iedere versie biedt beide keuzes.
 for(const version of [1,7,20])for(const use of [false,true]){
 await setAppointment(a,version,'Scan');await setAppointment(b,7,'Eigen');await run(a,'A.invite()');
 await choice(b,use);await scan(b,await qr(a));
 assert.equal(await seq(b),use?Math.max(7,version)+1:7);
 assert.equal(await run(b,'kringGegevens.get(st.cur).afspraak.plek'),use?'Scan':'Eigen');
 assert((await b.evaluate(()=>window.choiceText)).includes(lang==='nl'?'Deze scan:':'This scan:'));
 }
 await restore(a,beforeScenario[0]);await restore(b,beforeScenario[1]);
 const mainId=await run(b,'st.cur');await run(b,"ga('make')");await b.type('#groupName','Andere groep');await b.click('#make button');await b.waitForSelector('#appointment');const otherId=await run(b,'st.cur');
 await update(a,'Juiste groep');await update(a,'Juiste groep');await choice(b,true);await paste(b,await run(a,'makeNote(st.cur)'));assert.equal(await run(b,'st.cur'),mainId);assert.equal(await run(b,`kringGegevens.get(${JSON.stringify(otherId)}).afspraak.plek`),'');
 // HKDF-fallback en doelscheiding gebruiken dezelfde bestaande WebCrypto-route.
 assert(await run(a,`(async()=>{const original=crypto.subtle.importKey.bind(crypto.subtle);crypto.subtle.importKey=(...args)=>args[2]==='HKDF'?Promise.reject(Error('unsupported')):original(...args);try{const note=await makeNote(st.cur);return (await readNote(note)).gid===st.cur}finally{crypto.subtle.importKey=original}})()`));
 await run(a,"ga('group')");await run(b,"ga('home')");assert(await b.$('[data-a=pasteNote]'));
 console.log('PASS briefjes: sleutelvernieuwing, drie profielen, kopiëren, selectie, XSS, beschadiging, oudere versie, conflict, meerdere groepen, retour en HKDF-fallback');
 // Twee onafhankelijke vernieuwingen vanaf dezelfde seq.
 await restore(a,original[0]);await restore(b,original[1]);
 for(const p of [a,b]){const rmPromise=p.click('[data-a=removeMember]:last-of-type');await answer(p,true,C);await rmPromise;await p.waitForSelector('.qr')}
 const other=await qr(a),unchanged=await saved(b);const twoKeysReject=scan(b,other);await answer(b,false,lang==='nl'?'twee sleutels':'two keys');await twoKeysReject;assert.equal(await saved(b),unchanged);
 const tie=scan(b,other);await answer(b,true,lang==='nl'?'twee sleutels':'two keys');await b.waitForSelector('dialog[aria-labelledby="member-choice-title"]');await b.click('dialog button');await tie;assert.equal(await run(a,'st.k[st.cur].kring.sleutel'),await run(b,'st.k[st.cur].kring.sleutel'));
 // Sleutelovername: beide seq-routes en alle afspraakversies, inclusief beide conflictkeuzes.
 const renewed=await snap(a);
 for(const equalSeq of [false,true])for(const delta of [-1,0,1])for(const incoming of [false,true]){
 await restore(a,renewed);await restore(b,original[1]);
 await run(a,"(async()=>{const g=kringGegevens.get(st.cur);g.afspraak={versie:5,plek:'Binnen',datum:'2027-01-02',tijd:'19:30',terugval:true};st.k[st.cur].kring=await kringPak(g,st.k[st.cur].kring.sleutel);await A.invite()})()");
 await run(b,`(async()=>{const g=kringGegevens.get(st.cur);g.seq=${equalSeq?1:0};g.afspraak={versie:${5+delta},plek:'Eigen',datum:'2027-01-03',tijd:'20:00',terugval:false};st.k[st.cur].kring=await kringPak(g,st.k[st.cur].kring.sleutel);await save()})()`);
 const url=await qr(a);const adopt=scan(b,url);await answer(b,true,lang==='nl'?(equalSeq?'twee sleutels':'Overnemen?'):(equalSeq?'two keys':'Accept?'));await b.waitForSelector('dialog[aria-labelledby="member-choice-title"]');
 await choice(b,incoming);
 await b.click('dialog button');await adopt;
 assert.deepEqual(await run(b,'kringGegevens.get(st.cur).afspraak'),incoming?{versie:Math.max(5,5+delta)+1,plek:'Binnen',datum:'2027-01-02',tijd:'19:30',terugval:true}:{versie:5+delta,plek:'Eigen',datum:'2027-01-03',tijd:'20:00',terugval:false});
 assert.equal(await run(a,'st.k[st.cur].kring.sleutel'),await run(b,'st.k[st.cur].kring.sleutel'));
 }
 // Een echte oude payload zonder seq, versleuteld met de bestaande WebCrypto-route.
 assert.equal(await run(c,`(async()=>{const x=JSON.parse(${JSON.stringify(original[2])}).st;for(const k of Object.values(x.k)){const g=await kringLees(k.kring);delete g.seq;const key=await crypto.subtle.importKey('raw',from64(k.kring.sleutel),'AES-GCM',false,['encrypt']);k.kring.data=bytes64(await crypto.subtle.encrypt({name:'AES-GCM',iv:from64(k.kring.iv)},key,new TextEncoder().encode(JSON.stringify(g))))}const read=await leesToestand(x);return [...read.gegevens.values()][0].seq})()`),0);
 for(const bad of [-1,1.5,null,'1'])assert(await run(c,`kringPak({naam:'test',sym:'x',seq:${JSON.stringify(bad)}}).then(()=>false,()=>true)`));
 for(const p of pages){await run(p,"ga('restore')");assert(await p.$('form + small'));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);console.log(`PASS ${lang} ${width}: drie profielen, QR, verwijderen, overname, weigeren, oude/twee sleutels, opslagfout, migratie, XSS, restore, netwerk en console`);
 for(const ctx of contexts)await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
