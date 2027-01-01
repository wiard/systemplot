// SYSTEMPLOT_PUPPETEER=/Users/wiardvasen/tafel/node_modules/puppeteer node testen/kerfstok.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const source=fs.readFileSync('index.html','utf8'),html=source.replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
const scan=(p,value)=>run(p,`processCode(${JSON.stringify(value)})`);
const log=msg=>console.log(`[${new Date().toISOString()}] ${msg}`);
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox'],protocolTimeout:60000});try{
for(const lang of ['nl','en'])for(const width of [390,1280]){
log(`START ${lang} ${width}`);
const contexts=await Promise.all([0,1,2].map(()=>browser.createBrowserContext())),pages=await Promise.all(contexts.map(c=>c.newPage())),errors=[],requests=[];
for(const [i,p] of pages.entries()){
 log(`Setup pagina ${i}`);
 await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);await p.setRequestInterception(true);
 p.on('request',r=>{const u=new URL(r.url());if(r.isNavigationRequest())return r.respond({status:200,contentType:'text/html',body:html});const name=decodeURIComponent(u.pathname).slice(1);if(!name.includes('..')&&fs.existsSync(name)&&fs.statSync(name).isFile())return r.respond({status:200,body:fs.readFileSync(name),contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.woff2')?'font/woff2':name.endsWith('.json')?'application/json':'image/png'});r.abort()});
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('fetching the script'))errors.push(m.text())});
 p.on('dialog',d=>{log(`DIALOG p${i}: ${d.type()} "${d.message()}"`);d.accept()});
 log(`Navigeer pagina ${i}`);
 await p.goto(process.env.SYSTEMPLOT_URL||'http://localhost:8765');
 log(`Taal instellen pagina ${i}`);
 await run(p,`st.taal=${JSON.stringify(lang)};draw()`);
 log(`Account maken pagina ${i}`);
 await p.click('[data-v=you]');await p.type('#alias',['Proef A','Proef B','Proef C'][i]);await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');
 log(`Pagina ${i} klaar`);
}
log('Stap: groep maken');
const [a,b,c]=pages;await a.click('[data-v=make]');await a.type('#groupName','Proefboek');await a.click('#make button');await a.waitForSelector('#appointment');
const connect=async(host,guest)=>{await run(host,'A.invite()');const invite=await run(host,'qrURL');await scan(guest,invite);if(await guest.$('dialog'))throw Error('unexpected dialog');await scan(host,await run(guest,'qrURL'));await run(guest,"ga('group')");await run(host,'dismissParty()')};
log('Stap: leden verbinden');
await connect(a,b);await connect(a,c);await connect(b,c);
// Existing groups from before this feature learn keys by exchanging codes again.
log('Stap: sleutels opnieuw uitwisselen');
for(const p of pages)await run(p,"(async()=>{for(const m of st.k[st.cur].leden)delete m.pub;await saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boekSleutels:{}})})()");
await connect(a,b);await connect(a,c);await connect(b,c);
await new Promise(r=>setTimeout(r,200));for(const p of pages)p.on('request',r=>requests.push(r.url()));
const ids=await run(a,'st.k[st.cur].leden.map(m=>m.id)'),gid=await run(a,'st.cur');
const submit=async(p,type,amount,unit='EUR')=>{await run(p,`ga(${JSON.stringify(type==='expense'?'house':'ledger')})`);await p.$eval('#amount',(e,v)=>e.value=v,amount);await p.$eval('#unit',(e,v)=>e.value=v,unit);await p.$eval('#memo',e=>e.value='<img src=x onerror=alert(1)>');await p.click(`#${type} button`);await p.waitForSelector('#debt');await p.waitForFunction(()=>!document.querySelector('#debt button').disabled)};
log('Stap: uitgave boeken');
await submit(a,'expense','30');assert.deepEqual(await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'),{EUR:{[ids[0]]:2000,[ids[1]]:-1000,[ids[2]]:-1000}});
assert.equal(await a.$('article img'),null);
log('Stap: export via plakken');
const entry=await run(a,'kringGegevens.get(st.cur).boek[0]'),note=await run(a,'makeNote(st.cur)');await run(a,`A.shareBook(${JSON.stringify(entry.id)})`);const exported=await a.$eval('#noteText',e=>e.value);assert.equal(note.length,exported.length);assert.equal(await run(a,"makeMessage(st.cur,'Proef') .then(x=>x.length)"),note.length);assert(/^[\w-]+$/.test(exported));assert.equal(await a.$('.qr svg'),null,'QR verwijderd voor kerfstokregels');
log('Stap: samenvoegen');
await scan(b,exported);assert.deepEqual(await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'),await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'));
await scan(b,exported);assert.equal(await run(b,'kringGegevens.get(st.cur).boek.length'),1);
log('Stap: bevestigen');
await run(b,`A.confirmBook(${JSON.stringify(entry.id)})`);assert.equal(await b.$('[data-a=confirmBook]'),null);const confirmed=await run(b,`envelope(st.cur,{boek:kringGegevens.get(st.cur).boek})`);await run(a,"ga('paste')");await a.$eval('#pasteBox',(e,value)=>e.value=value,confirmed);await run(a,'A.readNote()');assert(await run(a,`!!kringGegevens.get(st.cur).boek[0].confirmations[${JSON.stringify(ids[1])}]`));
// Functional rejection of changed signed content and changed ciphertext, with no mutation.
log('Stap: gewijzigde handtekening afwijzen');
const before=await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)');const damaged=exported.slice(0,40)+(exported[40]==='A'?'B':'A')+exported.slice(41);await scan(b,damaged);assert.equal(await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)'),before);
assert.equal(await run(a,`(async()=>{const r=JSON.parse(JSON.stringify(kringGegevens.get(st.cur).boek[0]));r.memo='changed';try{await checkBook([r]);return false}catch{return true}})()`),true);
const wrongSignature=await run(a,`(async()=>{const r=JSON.parse(JSON.stringify(kringGegevens.get(st.cur).boek[0]));r.memo='changed';return envelope(st.cur,{boek:[r]})})()`);await run(b,"ga('paste')");await b.$eval('#pasteBox',(e,value)=>e.value=value,wrongSignature);await run(b,'A.readNote()');assert.equal(await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)'),before);assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Ongeldige of gewijzigde boekregel geweigerd.':'Invalid or changed book entry refused.');
await run(a,`ga('ledger');A.reverseBook(${JSON.stringify(entry.id)})`);assert(Object.values((await run(a,'bookBalances(kringGegevens.get(st.cur).boek)')).EUR).every(n=>n===0));assert.equal(await run(a,'kringGegevens.get(st.cur).boek.length'),2);
let counter=await run(a,'kringGegevens.get(st.cur).boek.at(-1).id');await run(a,`A.reverseBook(${JSON.stringify(counter)})`);assert.equal((await run(a,'bookBalances(kringGegevens.get(st.cur).boek)')).EUR[ids[0]],2000);counter=await run(a,'kringGegevens.get(st.cur).boek.at(-1).id');await run(a,`A.reverseBook(${JSON.stringify(counter)})`);assert.equal((await run(a,'bookBalances(kringGegevens.get(st.cur).boek)')).EUR[ids[0]],0);
await submit(a,'expense','9','liter water');const balance=await run(a,'bookBalances(kringGegevens.get(st.cur).boek)');assert.equal(balance['liter water'][ids[0]],600);assert.equal(balance.EUR[ids[0]],0);
// Alternative units like XMR are tracked separately from EUR.
await submit(a,'expense','0.05','XMR');const balanceXmr=await run(a,'bookBalances(kringGegevens.get(st.cur).boek)');assert(balanceXmr.XMR[ids[0]]>0,'XMR balance for payer');assert.equal(balanceXmr.EUR[ids[0]],0,'EUR unchanged');assert.equal(balanceXmr['liter water'][ids[0]],600,'liter water unchanged');
// Non-divisible cents remain exact and deterministic.
await submit(a,'expense','0.04');assert.deepEqual(await run(a,'kringGegevens.get(st.cur).boek.at(-1).parts.map(p=>p.amount)'),[2,1,1]);
// Backup uses real encrypt/decrypt and the normal state validator.
log('Stap: reservekopie');
assert.equal(await run(a,`(async()=>{const packed=JSON.parse(await backup('reserve-proef-123',JSON.stringify(st)));const key=await reserveKey('reserve-proef-123',from64(packed.zout));const x=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(packed.iv)},key,from64(packed.data))));const restored=await leesToestand(x);return JSON.stringify(restored.gegevens.get(st.cur).boek)===JSON.stringify(kringGegevens.get(st.cur).boek)})()`),true);
assert.equal(await run(a,`(async()=>{const p=await kringPak(kringGegevens.get(st.cur),st.k[st.cur].kring.sleutel);return JSON.stringify((await kringLees(p)).boek)===JSON.stringify(kringGegevens.get(st.cur).boek)})()`),true);
// Invalid input and failed storage never create a second attempt or a phantom entry.
await run(a,"ga('house')");const beforeFailure=await run(a,'JSON.stringify(kringGegevens.get(st.cur).boek)');
await a.$eval('#amount',e=>e.value='wrong');await a.click('#expense button');await a.waitForFunction(()=>!document.querySelector('#expense button').disabled);assert.equal(await run(a,'JSON.stringify(kringGegevens.get(st.cur).boek)'),beforeFailure);assert(await a.$eval('#status',e=>e.textContent.length>0));
await run(a,"window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='tafel-opslag-2')throw Error('quota');return window.originalSet.call(this,k,v)}");await a.$eval('#amount',e=>e.value='4');await a.click('#expense button');await a.waitForFunction(()=>!document.querySelector('#expense button').disabled);assert.equal(await run(a,'JSON.stringify(kringGegevens.get(st.cur).boek)'),beforeFailure);await run(a,'Storage.prototype.setItem=window.originalSet');
// A fully confirmed 6-person fixture uses multiple equally sized opaque packets.
log('Stap: 6-persoons test');
const large=await run(a,`(async()=>{
const r={...JSON.parse(JSON.stringify(bookBody(kringGegevens.get(st.cur).boek[0]))),id:random64(16).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''),memo:'試'.repeat(200),total:600,parts:[{id:st.memberId,amount:100}],confirmations:{}},keys={...kringGegevens.get(st.cur).boekSleutels},privateKeys=[];
for(let i=0;i<5;i++){const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),id=random64(8),pub=await crypto.subtle.exportKey('jwk',pair.publicKey);keys[id]=publicKey(pub);r.names[id]='Proef deelnemer '+(i+1);privateKeys.push({id,key:pair.privateKey});r.parts.push({id,amount:100})}
r.sig=await bookSign(bookBody(r));for(const {id,key} of privateKeys)r.confirmations[id]={pub:keys[id],sig:bytes64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,bookBytes(confirmBody(r,id))))};await saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boekSleutels:keys,boek:await mergeBook(kringGegevens.get(st.cur).boek,[r])});return {id:r.id,keys}
})()`);
await run(b,`saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boekSleutels:${JSON.stringify(large.keys)}})`);
await run(a,`A.shareBook(${JSON.stringify(large.id)})`);const parts=await run(a,'bookExports');assert(parts.length>1);await run(b,"ga('scan')");const scanEpoch=await run(b,'scanEpoch');const reversedParts=[...parts].reverse();await scan(b,reversedParts[0]);await scan(b,reversedParts[0]);assert.equal(await run(b,'scanEpoch'),scanEpoch);assert.equal(await run(b,'st.s'),'scan');for(const part of reversedParts.slice(1)){assert.equal(part.length,note.length);await scan(b,part)}assert.equal(await run(b,`Object.keys(kringGegevens.get(st.cur).boek.find(r=>r.id===${JSON.stringify(large.id)}).confirmations).length`),5);
// Maker never confirms: debt entered by debtor, own counter-entry, and another payer.
const cases=await run(a,`(async()=>{
const base=bookBody(kringGegevens.get(st.cur).boek[0]),out=[];
for(const spec of [{payer:${JSON.stringify(ids[1])},parts:[{id:st.memberId,amount:1000}],total:1000,type:'debt'}, {direction:-1,reverse:base.id}, {payer:${JSON.stringify(ids[1])}}]){
await appendBook({...base,...spec,id:random64(16).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''),maker:st.memberId,pub:publicKey(st.key)});
const r=kringGegevens.get(st.cur).boek.at(-1);await A.confirmBook(r.id);if(Object.keys(kringGegevens.get(st.cur).boek.at(-1).confirmations).length)throw Error('self confirmation');out.push(r);
}return out})()`);
for(const r of cases){
 assert(!await run(a,`recipients(${JSON.stringify(r)}).includes(st.memberId)`));
 assert(!await a.$(`article:last-child [data-a=confirmBook]`));
 await scan(b,await run(a,`envelope(st.cur,{boek:[${JSON.stringify(r)}]})`));
 assert(await b.$('article:last-child [data-a=confirmBook]'));
 await run(b,`A.confirmBook(${JSON.stringify(r.id)})`);
 await scan(a,await run(b,`envelope(st.cur,{boek:[kringGegevens.get(st.cur).boek.find(r=>r.id===${JSON.stringify(r.id)})]})`));
 if(r.parts.length>1){
  const lines=await a.$eval(`[data-a=shareBook][data-v="${r.id}"]`,e=>e.closest('article').textContent);
  if(r.direction<0)assert(lines.includes(lang==='nl'?'bevestigd':'confirmed'));assert(lines.includes('open'));
 }
}
// Invitation excludes historical/nonmember keys, and malformed key maps are refused.
await run(a,'A.invite()');const inviteSnapshot=await run(a,`(async()=>{const p=decode(qrURL.split('#i=')[1],'i');return kringLees({sleutel:p.k.s,iv:p.k.i,data:p.k.d})})()`);
assert.deepEqual(Object.keys(inviteSnapshot.boekSleutels).sort(),ids.slice().sort());
assert.equal(await run(a,`(async()=>{for(const value of [null,[],{bad:{x:'bad',y:'bad'}},Object.fromEntries(Array.from({length:2001},(_,i)=>[i,{}]))]){try{await readBookKeys({boekSleutels:value});return false}catch{}}return true})()`),true);
// An unshared old entry is delivered inside a current-key envelope after rotation.
const historical=cases[0];
await run(b,`saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boek:kringGegevens.get(st.cur).boek.filter(r=>r.id!==${JSON.stringify(historical.id)})})`);
// Removing a member rotates the existing group key. Only fresh-key holders can read new entries.
log('Stap: lid verwijderen');
log(`ids=${JSON.stringify(ids)}`);
const removeMemberPromise=run(a,`A.removeMember(${JSON.stringify(ids[2])})`);
log('Wacht op bevestigingsdialoog');
await a.waitForSelector('dialog[aria-labelledby="confirm-title"]',{timeout:10000});
log('Klik op ja');
await a.click('dialog button[value="yes"]');
log('Wacht op sluiten');
await a.waitForFunction(()=>!document.querySelector('dialog[aria-labelledby="confirm-title"]'),{timeout:10000});
log('Wacht op removeMember promise (roept intern A.invite() aan)');
await removeMemberPromise;
log('removeMember klaar');
log('Haal qrURL op van a');
const qrURLValue=await run(a,'qrURL');
log(`qrURL: ${qrURLValue?.substring(0,50)}...`);
log('Scan qrURL op b');
const rotating=scan(b,qrURLValue);
log('Wacht op confirm dialoog (renewKey) op b');
await b.waitForSelector('dialog[aria-labelledby="confirm-title"]',{timeout:10000});
log('Klik ja op renewKey dialoog');
await b.click('dialog button[value="yes"]');
await b.waitForFunction(()=>!document.querySelector('dialog[aria-labelledby="confirm-title"]'),{timeout:10000});
log('Wacht op chooseMembers dialoog op b');
await b.waitForSelector('dialog[aria-labelledby="member-choice-title"]',{timeout:10000});
await b.$eval('dialog input[data-member="2"]',e=>e.checked=false);await b.click('dialog button');await rotating;
await scan(a,await run(b,'qrURL'));await run(a,'dismissParty()');
await run(a,`A.shareBook(${JSON.stringify(historical.id)})`);const oldEnvelope=await a.$eval('#noteText',e=>e.value);
await scan(b,oldEnvelope);assert(await run(b,`kringGegevens.get(st.cur).boek.some(r=>r.id===${JSON.stringify(historical.id)}&&r.seq===0)`));
assert.equal(await run(c,`readNote(${JSON.stringify(oldEnvelope)}).then(()=>false,()=>true)`),true);
assert.equal(await run(a,`(async()=>{const r=kringGegevens.get(st.cur).boek[0];for(const patch of [{group:'g-'+'ff'.repeat(16)},{seq:kringGegevens.get(st.cur).seq+1}]){try{await importBook(st.cur,[{...r,...patch}]);return false}catch(e){if(e.message!=='bookInvalid')return false}}return true})()`),true);
await run(a,'A.invite()');assert(!await run(a,`(async()=>{const p=decode(qrURL.split('#i=')[1],'i'),g=await kringLees({sleutel:p.k.s,iv:p.k.i,data:p.k.d});return Object.hasOwn(g.boekSleutels,${JSON.stringify(ids[2])})})()`));
await submit(a,'expense','8');const fresh=await run(a,'envelope(st.cur,{boek:[kringGegevens.get(st.cur).boek.at(-1)]})');assert.equal(await run(c,`readNote(${JSON.stringify(fresh)}).then(()=>false,()=>true)`),true);
for(const p of pages)for(const screen of ['group','house','ledger','bookShare']){if(screen==='bookShare')await run(p,'A.shareBook(kringGegevens.get(st.cur).boek[0]?.id)').catch(()=>{});else await run(p,`ga(${JSON.stringify(screen)})`);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang} ${width} ${screen}`)}
await run(a,"ga('ledger')");await a.screenshot({path:`/tmp/kerfstok-${lang}-${width}.png`,fullPage:true});
// Deposit tests - use member b who has no debt
log('Stap: borg boeken');
await run(b,"ga('ledger')");await b.$eval('#depositAmount',e=>e.value='50');await b.$eval('#depositUnit',e=>e.value='EUR');await b.$eval('#depositMemo',e=>e.value='contant bij Nachtlezer');await b.click('#deposit button');await b.waitForSelector('#debt');
const depositEntry=await run(b,'kringGegevens.get(st.cur).boek.find(r=>r.type==="deposit")');assert(depositEntry,'deposit entry created');assert.equal(depositEntry.total,5000);
const roomB=await run(b,`memberRoom(depositBalances(kringGegevens.get(st.cur).boek),bookBalances(kringGegevens.get(st.cur).boek),st.memberId,'EUR')`);assert.equal(roomB.deposit,5000,'deposit €50');assert.equal(roomB.room,5000-roomB.debt,'room = deposit - existing debt');
log('Stap: borg bevestigen');
await scan(a,await run(b,`envelope(st.cur,{boek:[kringGegevens.get(st.cur).boek.find(r=>r.type==='deposit')]})`));assert(await run(a,`kringGegevens.get(st.cur).boek.find(r=>r.type==='deposit')`));
await run(a,`A.confirmBook(${JSON.stringify(depositEntry.id)})`);assert(await run(a,`Object.keys(kringGegevens.get(st.cur).boek.find(r=>r.id===${JSON.stringify(depositEntry.id)}).confirmations).length>0`));
log('Stap: uitgave met borg');
const bMemberIdInGroup=await run(b,'st.memberId');
const balanceBefore=await run(b,`bookBalances(kringGegevens.get(st.cur).boek)['EUR']?.[st.memberId]||0`);
// Create an expense where a is payer and b is one of the shared members, so b's balance decreases
const aMemberId=await run(a,'st.memberId');
await run(a,"ga('house')");await a.$eval('#payer',e=>e.value=e.querySelector('option').value);// Select first option (should be a)
assert.equal(await a.$eval('#payer',e=>e.value),aMemberId,'payer should be a');
await a.$eval('#amount',e=>e.value='60');await a.$eval('#unit',e=>e.value='EUR');await a.click('#expense button');await a.waitForSelector('#debt');
const lastEntry=await run(a,'kringGegevens.get(st.cur).boek.at(-1)');
assert.equal(lastEntry.type,'expense');assert.equal(lastEntry.unit,'EUR');assert.equal(lastEntry.payer,aMemberId,'payer is a');
// b's part in the expense
const bPart=lastEntry.parts.find(p=>p.id===bMemberIdInGroup);
assert(bPart,`b (${bMemberIdInGroup}) should be in parts: ${JSON.stringify(lastEntry.parts.map(p=>p.id))}`);
assert.equal(bPart.amount,3000,'b owes €30 of €60 expense');
await scan(b,await run(a,`envelope(st.cur,{boek:[kringGegevens.get(st.cur).boek.at(-1)]})`));
const balanceAfter=await run(b,`bookBalances(kringGegevens.get(st.cur).boek)['EUR']?.[st.memberId]||0`);
assert(balanceAfter<balanceBefore,`b's balance decreased: ${balanceBefore} -> ${balanceAfter}`);
// Check room calculation
const roomAfterDebt=await run(b,`memberRoom(depositBalances(kringGegevens.get(st.cur).boek),bookBalances(kringGegevens.get(st.cur).boek),st.memberId,'EUR')`);
assert.equal(roomAfterDebt.deposit,5000,'deposit still €50');
// Room = deposit - debt. If balance is negative, debt = abs(balance), room < deposit.
// If balance is positive or zero, debt = 0, room = deposit.
if(balanceAfter<0){assert(roomAfterDebt.debt>0,'debt when balance negative');assert(roomAfterDebt.room<5000,'room < deposit when in debt')}
else{assert.equal(roomAfterDebt.debt,0,'no debt when balance >= 0')}
log('Stap: waarschuwing bij overschrijding');
const overCheck=await run(b,`checkOverDeposit(kringGegevens.get(st.cur).boek,${roomAfterDebt.room+1000},st.memberId,'EUR')`);assert(overCheck<0,'over deposit warning needed');
log('Stap: eindafrekening');
const settlementRefund=await run(b,`settlementHtml(kringGegevens.get(st.cur).boek,st.memberId)`);assert(settlementRefund.length>0,'settlement shows something');
log('Stap: tegenboeking borg');
await run(b,`A.reverseBook(${JSON.stringify(depositEntry.id)})`);const reversedDeposit=await run(b,`kringGegevens.get(st.cur).boek.find(r=>r.reverse===${JSON.stringify(depositEntry.id)})`);assert(reversedDeposit,'deposit reversal exists');assert.equal(reversedDeposit.direction,-1);
const roomAfterReverse=await run(b,`memberRoom(depositBalances(kringGegevens.get(st.cur).boek),bookBalances(kringGegevens.get(st.cur).boek),st.memberId,'EUR')`);assert.equal(roomAfterReverse.deposit,0,'deposit reversed');
log('Stap: borg in andere eenheid');
await run(b,"ga('ledger')");await b.$eval('#depositAmount',e=>e.value='5');await b.$eval('#depositUnit',e=>e.value='liter water');await b.click('#deposit button');await b.waitForSelector('#debt');
const waterDeposit=await run(b,`depositBalances(kringGegevens.get(st.cur).boek)['liter water']?.[st.memberId]`);assert.equal(waterDeposit,500,'water deposit separate');
const eurRoom=await run(b,`memberRoom(depositBalances(kringGegevens.get(st.cur).boek),bookBalances(kringGegevens.get(st.cur).boek),st.memberId,'EUR')`);assert.equal(eurRoom.deposit,0,'EUR deposit still zero after water deposit');
log('Stap: export even lang als briefje');
const depositForExport=await run(b,'kringGegevens.get(st.cur).boek.find(r=>r.type==="deposit")');await run(b,`A.shareBook(${JSON.stringify(depositForExport.id)})`);const exportedDeposit=await b.$eval('#noteText',e=>e.value);const noteLength=await run(b,'makeNote(st.cur).then(x=>x.length)');assert.equal(exportedDeposit.length,noteLength,'deposit export same length as note');
// Sync deposit entries one by one to a so backup contains them (envelope has size limit)
for(const entry of await run(b,'kringGegevens.get(st.cur).boek.filter(r=>r.type==="deposit"||r.reverse)')){
await scan(a,await run(b,`envelope(st.cur,{boek:[kringGegevens.get(st.cur).boek.find(r=>r.id===${JSON.stringify(entry.id)})]})`));
}
const backupData=await run(a,"backup('reserve-proef-123',JSON.stringify(st))"),backupFile=path.join(require('node:os').tmpdir(),`kerfstok-backup-${process.pid}.json`);fs.writeFileSync(backupFile,backupData);
try{
 log('Stap: wis alles');
 run(c,'A.erase()');await c.waitForSelector('dialog[aria-labelledby="confirm-title"]');await c.click('dialog button[value="yes"]');await c.waitForFunction(()=>!document.querySelector('dialog[aria-labelledby="confirm-title"]'));assert.equal(await c.evaluate(()=>localStorage.getItem('tafel-opslag-2')),null);assert.equal(await run(c,'kringGegevens.size'),0);
 await run(c,"ga('you')");await c.type('#alias','Proef herstel');await c.type('#pass','nieuwe-code-123');await c.click('#you button');await c.waitForSelector('[data-v=make]');await run(c,"ga('restore')");await (await c.$('#file')).uploadFile(backupFile);await c.type('#backupPass','reserve-proef-123');await c.click('#restore button');await c.waitForSelector('[data-a=open]');
 assert.equal(await run(c,`JSON.stringify(kringGegevens.get(${JSON.stringify(gid)}).boek)`),await run(a,'JSON.stringify(kringGegevens.get(st.cur).boek)'));
 assert.equal(await run(c,`(async()=>{const loaded=await leesToestand(await store.get('nieuwe-code-123'));return JSON.stringify(loaded.gegevens.get(${JSON.stringify(gid)}).boek)===JSON.stringify(kringGegevens.get(${JSON.stringify(gid)}).boek)})()`),true);
}finally{fs.unlinkSync(backupFile)}
assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);assert(!/href\s*=\s*["'][^"']*(paypal|bank|wallet|coinbase|stripe)/i.test(source));
console.log(`PASS ${lang} ${width}: book, signatures, QR, merge, counter-entry, units, backup, key rotation, layout, no requests/errors`);
for(const context of contexts)await context.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
