// Run: SYSTEMPLOT_PUPPETEER=/path/to/puppeteer node testen/systemplot-slank.cjs
const assert=require('node:assert/strict'),fs=require('node:fs');
const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const source=fs.readFileSync('index.html','utf8');
const html=source.replace('const askConfirm=', 'let askConfirm=').replace('const processCode=', 'let processCode=').replace('}</script></body>',';window.testRun=code=>eval(code);}</script></body>');
const run=(p,code)=>p.evaluate(code=>window.testRun(code),code);
const scan=(p,value)=>run(p,`processCode(${JSON.stringify(value)})`);
const screen=(p,name)=>run(p,`ga(${JSON.stringify(name)})`);
const value=(p,id,text)=>p.$eval('#'+id,(e,v)=>e.value=v,text);
async function suite(mode='all'){
 const browser=await puppeteer.launch({headless:true,args:['--no-sandbox'],protocolTimeout:60000});
 try{for(const lang of ['nl','en'])for(const width of [390,1280]){
  const contexts=await Promise.all([0,1,2,3].map(()=>browser.createBrowserContext()));
  const pages=await Promise.all(contexts.map(c=>c.newPage())),errors=[],network=[];
  for(const [i,p] of pages.entries()){
   await p.setViewport({width,height:width===390?844:900});await p.setBypassServiceWorker(true);await p.setRequestInterception(true);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('fetching the script')&&!m.text().includes('Failed to load resource'))errors.push(m.text())});
   p.on('request',r=>{const url=new URL(r.url());if(r.isNavigationRequest())return r.respond({status:200,contentType:'text/html',body:html});if(url.protocol==='data:')return r.continue();const name=decodeURIComponent(url.pathname).slice(1);if(!name.includes('..')&&fs.existsSync(name)&&fs.statSync(name).isFile())return r.respond({status:200,body:fs.readFileSync(name),contentType:name.endsWith('.js')?'application/javascript':name.endsWith('.json')?'application/json':name.endsWith('.woff2')?'font/woff2':'image/png'});network.push(url.href);return r.abort()});
   await p.goto('http://localhost:8765');await run(p,`st.taal=${JSON.stringify(lang)};draw()`);
   // 1. First use is scanner; setup is reached via My tables. Camera does not start automatically.
   assert.equal(await run(p,'st.s'),'scan');assert(await p.$('#camera'));assert(await p.$('[data-a=showWhat]'));assert(await p.$('[data-a=openMessage]'));
   assert(await p.$('#start-scan'),'Start scanner button must be visible');assert.equal(await p.$eval('#camera',e=>!!e.srcObject),false,'Camera must not start automatically');
   await p.click('[data-v=home]');await p.click('[data-v=you]');await p.type('#alias',['Zeewind','Maanlicht','Bosuil','Vuurvlieg'][i]);await p.type('#pass','proef-wachtzin-123');await p.click('#you button');await p.waitForFunction(()=>document.body.dataset.screen==='scan');
  }
  const [a,b,c,d]=pages;
  await screen(a,'make');await value(a,'groupName','Proeftafel');await a.click('#make button');await a.waitForSelector('#codeRed');
  const gid=await run(a,'st.cur'),idA=await run(a,'st.memberId'),idB=await run(b,'st.memberId'),idC=await run(c,'st.memberId');
  const connect=async guest=>{await run(a,'A.invite()');const invite=await run(a,'qrURL');await scan(guest,invite);assert.equal(await run(guest,'st.s'),'joined');assert.equal(await run(guest,'qrURL'),'');assert.equal(await guest.$('[data-a=showName]'),null);await run(guest,'dismissParty()');await screen(guest,'group')};
  if(mode==='all'||mode==='scanner'){
   await run(a,'A.invite()');const expired=await run(a,"(()=>{const p=decode(qrURL.split('=')[1],'i');p.e=Date.now()-1;return urlFor('i',p)})()");await scan(b,expired);assert.equal(await run(b,'st.kies.length'),0);
   assert.equal(await b.$('input[type=file]'),null);assert.equal(await b.$('textarea'),null,'Scanner has no paste fallback');
  }
  await screen(a,'group');await value(a,'codeRedText','Proef rood');await a.click('#codeRed button');await a.waitForFunction(()=>!document.querySelector('#codeRed button').disabled);assert.equal(await run(a,'kringGegevens.get(st.cur).codeRedSeq'),1);await connect(b);assert.equal(await run(b,'kringGegevens.get(st.cur).codeRedText'),'Proef rood');
  // 2. Booking imports never manage membership; joining does that explicitly.
  assert.equal(await run(a,'st.k[st.cur].leden.length'),1);
  const submit=async(p,kind,amount,unit='EUR',memo='')=>{
   await screen(p,'book');await run(p,`$('bookKind').value=${JSON.stringify(kind)};updateBookKind()`);await value(p,'amount',amount);await value(p,'unit',unit);await value(p,'memo',memo||'Proefuitgave');
   if(kind==='debt'||kind==='settled'){await p.select('#from',await run(p,'st.memberId'));await p.select('#to',idA)}
   await p.click('#book button');await p.waitForFunction(()=>!document.querySelector('#book')||!document.querySelector('#book button').disabled);
   assert.equal(await run(p,'st.s'),'showQRs',await p.$eval('#status',e=>e.textContent).catch(()=>''));
   return run(p,'qrURL');
  };
  // Both SEC1 parities round-trip byte-for-byte; raw import must receive 65 bytes.
  assert.equal(await run(b,`(async()=>{const key=await crypto.subtle.importKey('jwk',publicKey(st.key),{name:'ECDSA',namedCurve:'P-256'},true,['verify']),raw=new Uint8Array(await crypto.subtle.exportKey('raw',key));for(const prefix of [2,3]){const compressed=new Uint8Array(33);compressed[0]=prefix;compressed.set(raw.slice(1,33),1);const expanded=decompressP256(compressed);if(expanded.length!==65||expanded[0]!==4||(expanded[64]&1)!==(prefix&1))return false;if(prefix===2+(raw[64]&1)&&!expanded.every((v,i)=>v===raw[i]))return false;await crypto.subtle.importKey('raw',expanded,{name:'ECDSA',namedCurve:'P-256'},true,['verify'])}return true})()`),true);
  await run(a,`window.rawP256Imports=0;window.originalImportKey=crypto.subtle.importKey;crypto.subtle.importKey=function(format,data,algorithm,...rest){if(format==='raw'&&algorithm.namedCurve==='P-256'){if(data.byteLength!==65)throw new DOMException('Uncompressed key required','DataError');window.rawP256Imports++}return window.originalImportKey.call(this,format,data,algorithm,...rest)}`);
  const first=await submit(b,'expense','30');assert(first.length<600);assert(first.startsWith('https://systemplot.com/#b='));assert(await b.$('.qr svg'));const picture=await b.$('.qr').then(e=>e.screenshot({encoding:'base64'}));assert.equal(await run(b,`(async()=>{const image=new Image();image.src='data:image/png;base64,${picture}';await image.decode();return scanImage(image)})()`),first,'Rendered QR must scan at the actual viewport width');
  await run(a,'A.scan()');const wrongSelf=await run(b,`(async()=>{const r={...kringGegevens.get(st.cur).boek[0],maker:${JSON.stringify(idA)}};r.sig=await bookSign(bookBody(r));return encodeBookQR(r)})()`);await scan(a,wrongSelf);assert.equal(await run(a,'(kringGegevens.get(st.cur).boek||[]).length'),0,'Own member id must remain bound to own signing key');await scan(a,first);assert.equal(await run(a,'st.s'),'scan');assert.equal(await run(a,'st.k[st.cur].leden.length'),1);
  await run(a,`st.cur=${JSON.stringify(gid)};ga('ledger')`);assert(!(await a.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'vertrokken':'departed'),'An unknown booking member is not a departed member');
  assert((await a.evaluate(()=>window.rawP256Imports))>0);await run(a,'crypto.subtle.importKey=window.originalImportKey');
  // Complete mutual joining through invitations, not historical booking names.
  await run(b,'A.invite()');await scan(a,await run(b,'qrURL'));await run(a,'dismissParty()');
  // 3-4. One scan persists and updates the same exact integer balances.
  assert.deepEqual(await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'),{EUR:{[idB]:1500,[idA]:-1500}});
  assert.deepEqual(await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'),await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'));
  const duplicateToast=await a.$eval('#toast',e=>e.textContent);const duplicateStore=await a.evaluate(()=>localStorage.getItem('tafel-opslag-2'));await scan(a,first);assert.equal(await run(a,'kringGegevens.get(st.cur).boek.length'),1);assert.equal(await a.evaluate(()=>localStorage.getItem('tafel-opslag-2')),duplicateStore,'Duplicate scan must not rewrite encrypted storage');assert.equal(await a.$eval('#toast',e=>e.textContent),duplicateToast);
  await connect(c);const second=await submit(c,'debt','10');await run(a,'A.scan()');await scan(a,second);await run(b,'A.scan()');await scan(b,second);await run(c,'A.scan()');await scan(c,first);
  await run(c,'A.invite()');const cInvite=await run(c,'qrURL');await scan(a,cInvite);await run(a,'dismissParty()');await scan(b,cInvite);await run(b,'dismissParty()');await run(b,'A.invite()');await scan(c,await run(b,'qrURL'));await run(c,'dismissParty()');
  for(const p of [a,b,c])assert.equal(await run(p,'st.k[st.cur].leden.length'),3);
  // Slank 2: older/equal appointments cannot replace the local appointment.
  await run(a,"saveBookGroup(st.cur,{...kringGegevens.get(st.cur),afspraak:{...readAppointment(),versie:8,plek:'Nieuwe proefplek'}})");
  await run(b,"saveBookGroup(st.cur,{...kringGegevens.get(st.cur),afspraak:{...readAppointment(),versie:7,plek:'Oude proefplek'}})");
  await run(b,'A.invite()');await scan(a,await run(b,'qrURL'));await run(a,'dismissParty()');assert.equal(await run(a,'kringGegevens.get(st.cur).afspraak.plek'),'Nieuwe proefplek');assert.equal(await a.$eval('#toast',e=>e.textContent),lang==='nl'?'Je hebt al een nieuwere afspraak.':'You already have a newer appointment.');
  await run(a,'A.invite()');await scan(b,await run(a,'qrURL'));await run(b,'dismissParty()');assert.equal(await run(b,'kringGegevens.get(st.cur).afspraak.versie'),8);
  await run(b,'A.invite()');await scan(a,await run(b,'qrURL'));await run(a,'dismissParty()');assert.equal(await run(a,'kringGegevens.get(st.cur).afspraak.versie'),8);
  // Distinct missing entries converge after two turns, including versioned code red.
  const turnA=await submit(a,'expense','3'),turnB=await submit(b,'expense','6');
  await run(a,"saveBookGroup(st.cur,{...kringGegevens.get(st.cur),codeRedText:'Nieuwe proefbetekenis',codeRedSeq:4})");
  await run(b,'A.scan()');for(const url of await run(a,'syncQRs(kringGegevens.get(st.cur).boek)'))await scan(b,url);
  assert((await b.$eval('#scan-status',e=>e.textContent)).includes(lang==='nl'?'Laat nu jouw bijwerkcode zien':'Now show your update code'));
  assert.equal(await run(b,'kringGegevens.get(st.cur).codeRedText'),'Nieuwe proefbetekenis');
  await run(a,'A.scan()');for(const url of await run(b,'syncQRs(kringGegevens.get(st.cur).boek)'))await scan(a,url);
  assert.deepEqual(await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'),await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'));
  // An empty-book series still carries settings. Long meanings use bounded QR fragments.
  const longMeaning='🌱'.repeat(250);await run(a,`saveBookGroup(st.cur,{...kringGegevens.get(st.cur),codeRedText:${JSON.stringify(longMeaning)},codeRedSeq:5})`);
  const settingsOnly=await run(a,'syncQRs([])');assert(settingsOnly.length>1);assert(settingsOnly.every(url=>url.length<600));await run(b,'A.scan()');for(const url of [...settingsOnly].reverse())await scan(b,url);assert.equal(await run(b,'kringGegevens.get(st.cur).codeRedText'),longMeaning);
  await run(a,"saveBookGroup(st.cur,{...kringGegevens.get(st.cur),codeRedText:'Verouderde betekenis',codeRedSeq:4})");const oldSetting=await run(a,'syncQRs([])'),settingStore=await b.evaluate(()=>localStorage.getItem('tafel-opslag-2'));for(const url of oldSetting)await scan(b,url);assert.equal(await b.evaluate(()=>localStorage.getItem('tafel-opslag-2')),settingStore);assert.equal(await run(b,'kringGegevens.get(st.cur).codeRedSeq'),5);
  // Restore original fixture so existing numerical regressions retain their meaning.
  for(const p of [a,b])await run(p,`saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boek:kringGegevens.get(st.cur).boek.slice(0,2)})`);
  if(mode==='all'||mode==='ledger'||mode==='legacy'){
   // 5. Changed ciphertext and an AES-valid packet carrying an invalid ECDSA signature fail atomically.
   const before=await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)');
   const damaged=first.slice(0,-10)+(first.at(-10)==='A'?'B':'A')+first.slice(-9);await scan(b,damaged);assert.equal(await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)'),before);
   const forged=await run(a,`(async()=>{const r=kringGegevens.get(st.cur).boek[0],url=await encodeBookQR(r),p=unurl(url.split('=')[1]),header=p.slice(0,29),key=await purposeKey(st.k[st.cur].kring.sleutel,'systemplot-book-v1'),plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(17,29),additionalData:header},key,p.slice(29));new Uint8Array(plain)[33]^=1;const cipher=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:p.slice(17,29),additionalData:header},key,plain)),out=new Uint8Array(29+cipher.length);out.set(header);out.set(cipher,29);return 'https://systemplot.com/#b='+b64url(out)})()`);await scan(b,forged);assert.equal(await run(b,'JSON.stringify(kringGegevens.get(st.cur).boek)'),before);
   // 6. Seven entries; shuffled order and duplicates; authenticated sequence progress.
   for(let i=0;i<5;i++)await submit(a,'expense','6','EUR','Proef '+i);
   const urls=await run(a,'syncQRs(kringGegevens.get(st.cur).boek)');assert.equal(urls.length,8);assert(urls.every(u=>u.length<600));
   await run(b,'A.scan()');for(const i of [6,0,6,3,1,2,4,5,7])await scan(b,urls[i]);assert((await b.$eval('#scan-status',e=>e.textContent)).startsWith(lang==='nl'?'Bijgewerkt':'Updated'));
   assert.equal(await run(b,'kringGegevens.get(st.cur).boek.length'),7);assert.deepEqual(await run(a,'bookBalances(kringGegevens.get(st.cur).boek)'),await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'));
   // Actual animated QR on screen changes after 3.5 seconds.
   await run(a,'A.showCurrent()');const shown=await run(a,'qrURL');await a.waitForFunction(old=>window.testRun('qrURL')!==old,{},shown);assert(await a.$('.qr svg'));
   // 7. Deposits, settled and exact hundredths in custom units.
   const dep=await submit(a,'deposit','100');await scan(b,dep);assert.equal(await run(b,`depositBalances(kringGegevens.get(st.cur).boek).EUR[${JSON.stringify(idA)}]`),10000);
   const paid=await submit(c,'settled','10');await scan(b,paid);assert.equal(await run(b,`bookBalances(kringGegevens.get(st.cur).boek).EUR[${JSON.stringify(idC)}]`),-1000); // Five expenses owed (10 EUR) remain.
   const water=await submit(a,'expense','0.04','liter water');await scan(b,water);assert.deepEqual(await run(a,'kringGegevens.get(st.cur).boek.at(-1).parts.map(p=>p.amount)'),[2,1,1]);
   const r=await run(a,'kringGegevens.get(st.cur).boek.at(-1).id');await run(a,`A.reverseBook(${JSON.stringify(r)})`);assert(Object.values(await run(a,"bookBalances(kringGegevens.get(st.cur).boek)['liter water']")).every(n=>n===0));
   // Six numbered members, 40-character memo, encrypted compressed key.
   const compact=await run(a,`(async()=>{const old=st.k[st.cur].leden,members=[...old];while(members.length<6)members.push({id:random64(8),alias:'Proefstoel '+members.length,sym:'🌱',pub:null});await saveBookGroup(st.cur,kringGegevens.get(st.cur),members);ga('book');return old})()`);
   assert.equal(await a.$eval('#memo',e=>e.maxLength),40);
   const six=await submit(a,'expense','6','EUR','1234567890123456789012345678901234567890');assert(six.length<600);assert.equal(await run(a,'bookExports.length'),1);
   const packet=await run(a,`(async()=>{const p=unurl(qrURL.split('=')[1]),header=p.slice(0,29),key=await purposeKey(st.k[st.cur].kring.sleutel,'systemplot-book-v1'),plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:header.slice(17),additionalData:header},key,p.slice(29)));return {version:p[0],gid:'g-'+[...p.slice(1,17)].map(x=>x.toString(16).padStart(2,'0')).join(''),prefix:plain[0],pub:b64url(plain.slice(0,33)),wire:b64url(p),names:Object.values(kringGegevens.get(st.cur).boek.at(-1).names)}})()`);
   assert.equal(packet.version,5);assert.equal(packet.gid,gid);assert([2,3].includes(packet.prefix));assert(!packet.wire.includes(packet.pub));assert.deepEqual(packet.names,['1','2','3','4','5','6']);
   // Large signed v30 content becomes a sequence and round-trips, including out-of-order scans.
   const large=await run(a,`(async()=>{const r={...bookBody(kringGegevens.get(st.cur).boek.at(-1)),id:b64url(crypto.getRandomValues(new Uint8Array(16))),memo:Array.from({length:200},(_,i)=>String.fromCharCode(0x4e00+i*13)).join(''),names:Object.fromEntries(bookMembers().map(m=>[m.id,m.alias+' oude lange proefnaam']))};r.sig=await bookSign(bookBody(r));r.confirmations={};return {r,urls:await syncQRs([r])}})()`);assert(large.urls.length>1);assert(large.urls.every(u=>u.length<600));
   await run(a,`showBookURLs(${JSON.stringify(large.urls)})`);assert.equal(await run(a,'st.s'),'showQRs');
   await run(b,'A.scan()');for(const url of [...large.urls].reverse())await scan(b,url);assert.equal(await run(b,'kringGegevens.get(st.cur).boek.at(-1).memo'),large.r.memo);
   // Restore three-member fixture; quota failure remains atomic.
   await run(a,`saveBookGroup(st.cur,kringGegevens.get(st.cur),${JSON.stringify(compact)})`);
   await screen(a,'book');await value(a,'amount','1');const saved=await run(a,'kringGegevens.get(st.cur).boek.length');
   await value(a,'memo','Proef opslagfout');await run(a,"window.oldSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)throw Error('quota');return window.oldSet.call(this,k,v)}");await a.click('#book button');await a.waitForFunction(()=>!document.querySelector('#book button').disabled);assert.equal(await run(a,'kringGegevens.get(st.cur).boek.length'),saved);assert(await a.$eval('#status',e=>e.textContent.length>0));await run(a,'Storage.prototype.setItem=window.oldSet');

  }
  if(mode==='all'||mode==='ledger'){
   // Kas v36: fresh real bookings, settlement QR, optional fields and totals.
   const originals=await Promise.all([a,b,c].map(p=>run(p,'kringGegevens.get(st.cur)')));
   for(const p of [a,b,c])await run(p,'saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boek:[]})');
   await screen(a,'home');assert(await a.$('[data-a=openMessage]'));
   for(const savedScreen of ['home','group']){await run(a,`st.s=${JSON.stringify(savedScreen)};save()`);await a.reload();await a.waitForSelector('#unlock');await a.type('#pass','proef-wachtzin-123');await a.click('#unlock button');await a.waitForSelector('#camera');assert.equal(await run(a,'st.s'),'scan');assert.equal(await a.$eval('#camera',e=>!!e.srcObject),false);assert(await a.$('[data-a=openMessage]'));await run(a,`st.cur=${JSON.stringify(gid)}`)}
   await screen(a,'book');assert.equal(await a.$eval('#bookMore',e=>e.open),false);assert.equal(await a.$eval('#memo',e=>e.required),true);assert.equal(await a.$eval('#bookKind',e=>e.type),'hidden');
   await value(a,'amount','30');await a.click('#book button');assert.equal(await run(a,'st.s'),'book');await value(a,'memo','Samen eten');await a.click('#book button');await a.waitForFunction(()=>document.body.dataset.screen==='showQRs');
   const expense=await run(a,'qrURL');for(const p of [b,c]){await screen(p,'scan');await scan(p,expense)}
   const expected=[idB,idC].sort().map(from=>({from,to:idA,amount:1000,unit:'EUR'}));
   assert.deepEqual((await run(a,'paymentPlan(kringGegevens.get(st.cur).boek)')).sort((x,y)=>x.from.localeCompare(y.from)),expected.sort((x,y)=>x.from.localeCompare(y.from)));
   await screen(a,'ledger');assert.equal(await a.$$eval('.payment',es=>es.length),2);assert.equal(await a.$eval('#spending',e=>e.open),false);assert((await a.$eval('#spending summary',e=>e.textContent)).includes('30'));
   assert.equal(await run(a,'expenseTotals(kringGegevens.get(st.cur).boek,true)'),lang==='nl'?'geld: € 30,00':'money: €30.00');assert.equal(await run(a,"expenseTotals([{type:'expense',unit:'constructor',category:'other',total:100,direction:1}])"),'1 constructor');
   for(let i=0;i<2;i++){
    await screen(a,'ledger');
    const countBefore=await run(a,'kringGegevens.get(st.cur).boek.length');
    assert.deepEqual(await run(a,`(()=>{window.paymentPending=A.settlePayment(0);const active=busy;window.duplicatePayment=A.settlePayment(0);return {active,stillActive:busy}})()`),{active:true,stillActive:true});
    await run(a,'Promise.all([window.paymentPending,window.duplicatePayment])');
    assert.equal(await run(a,'busy'),false);assert.equal(await run(a,'kringGegevens.get(st.cur).boek.length'),countBefore+1,'Repeated settlement creates exactly one booking');
    await a.waitForFunction(()=>document.body.dataset.screen==='showQRs');const paid=await run(a,'qrURL');assert.equal(await run(a,'kringGegevens.get(st.cur).boek.at(-1).type'),'debt');
    for(const p of [b,c]){await screen(p,'scan');await scan(p,paid)}
    for(const p of [a,b,c])assert.equal((await run(p,'paymentPlan(kringGegevens.get(st.cur).boek)')).length,1-i);
   }
   await screen(b,'ledger');assert((await b.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'Iedereen staat quitte.':'Everyone is square.'));
   // Four crossing expenses: resulting transfers cancel every integer balance.
   for(const [p,amount] of [[a,'12'],[b,'9'],[c,'6'],[a,'3']]){const url=await submit(p,'expense',amount);for(const q of [a,b,c].filter(q=>q!==p)){await screen(q,'scan');await scan(q,url)}}
   const balanced=await run(a,`(()=>{const entries=kringGegevens.get(st.cur).boek,balances=bookBalances(entries),plan=paymentPlan(entries);for(const p of plan){balances[p.unit][p.from]+=p.amount;balances[p.unit][p.to]-=p.amount}return {zero:Object.values(balances).every(u=>Object.values(u).every(n=>n===0)),count:plan.length}})()`);assert.equal(balanced.zero,true);assert.equal(balanced.count,2);
   await screen(a,'book');await a.click('#bookMore summary');await a.click('#isDeposit');await value(a,'amount','5');await value(a,'memo','Borgproef');await a.click('#book button');await a.waitForFunction(()=>document.body.dataset.screen==='showQRs');assert.equal(await run(a,'kringGegevens.get(st.cur).boek.at(-1).type'),'deposit');
   const depositQR=await run(a,'qrURL');await screen(b,'scan');await scan(b,depositQR);await screen(b,'book');const beforeWarning=await run(b,'kringGegevens.get(st.cur).boek.length');await value(b,'amount','60');await value(b,'memo','Borggrens');await b.click('#book button');await b.waitForSelector('dialog');assert((await b.$eval('dialog',e=>e.textContent)).includes(lang==='nl'?'boven zijn borg':'over their deposit'));await b.click('dialog button[value=no]');await b.waitForFunction(()=>!document.querySelector('#book button').disabled);assert.equal(await run(b,'kringGegevens.get(st.cur).boek.length'),beforeWarning);

   await screen(a,'book');await a.click('#bookMore summary');await value(a,'unit','liter water');await a.select('#category','water');await run(a,`document.querySelectorAll('[name=shared]').forEach(e=>e.checked=e.value!==${JSON.stringify(idC)})`);await value(a,'amount','4');await value(a,'memo','Waterproef');await a.click('#book button');await a.waitForFunction(()=>document.body.dataset.screen==='showQRs');assert.equal(await run(a,'kringGegevens.get(st.cur).boek.at(-1).parts.length'),2);assert((await run(a,'paymentPlan(kringGegevens.get(st.cur).boek)')).some(p=>p.unit==='liter water'));
   await screen(a,'book');await value(a,'amount','1');await value(a,'memo','Oude uitgave');await value(a,'bookDate','2020-01-01');await a.click('#book button');await a.waitForFunction(()=>document.body.dataset.screen==='showQRs');await screen(a,'ledger');await a.click('#spending > summary');assert.equal(await a.$eval('.book-entry strong',e=>e.textContent),'Waterproef');await a.click('#categories > summary');assert((await a.$eval('#categories',e=>e.textContent)).includes(lang==='nl'?'water':'water'));
   for(const name of ['ledger','book','home']){await screen(a,name);assert(!/kerfstok|huishoudboekje|household book|tally/i.test(await a.$eval('#app',e=>e.textContent)));assert.equal(await a.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)}
   for(const [i,p] of [a,b,c].entries())await run(p,`saveBookGroup(st.cur,${JSON.stringify(originals[i])})`);
  }
  if(mode==='all'||mode==='messages'){
   // 8-10. All three kinds, sender, local code-red meaning, fixed opaque export, foreign group.
   for(const p of [a,b,c])await run(p,"saveBookGroup(st.cur,{...kringGegevens.get(st.cur),codeRedText:'Kom naar de afgesproken plek'})");
   // Timestamp stays within the fixed encrypted packet and never persists.
   const timed=await run(a,`(async()=>{const original=Date.now;Date.now=()=>original()-25*60*60*1000;try{return await makeMessage(st.cur,'red','red')}finally{Date.now=original}})()`);
   await screen(b,'paste');await value(b,'pasteBox',timed);await run(b,'A.readNote()');assert((await b.$eval('#messageAge',e=>e.textContent)).startsWith(lang==='nl'?'Oud bericht':'Old message'));assert.equal(await b.$eval('#messageBody',e=>e.textContent),'');
   const recent=await run(a,`(async()=>{const original=Date.now;Date.now=()=>original()-60*60*1000;try{return await makeMessage(st.cur,'Proef recent')}finally{Date.now=original}})()`);
   await screen(b,'paste');await value(b,'pasteBox',recent);await run(b,'A.readNote()');assert.equal(await b.$eval('#messageAge',e=>e.textContent),'');assert.equal(await b.$eval('#messageBody',e=>e.textContent),'Proef recent');assert(await b.$eval('#messageTime',e=>e.dateTime&&e.textContent.length>0));
   const localBefore=await b.evaluate(()=>localStorage.getItem('tafel-opslag-2'));
   await run(a,"Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>window.shared=payload});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.copied=text}})");
   const exported=[];
   for(const kind of ['message','meeting','red']){
    await screen(a,'message');await a.select('#secretKind',kind);
    if(kind==='message')await value(a,'messageBox','Proef <img src=x onerror=alert(1)>');
    if(kind==='meeting'){await value(a,'secretPlace','Proefplein');await value(a,'secretDate','2027-01-03');await value(a,'secretTime','14:30')}
    await run(a,'A.encryptMessage()');
    const text=await a.$eval('#messageOutput',e=>e.value);await a.click('[data-a=shareMessage]');assert.deepEqual(await a.evaluate(()=>window.shared),{text});await a.click('[data-a=copyMessage]');assert.equal(await a.evaluate(()=>window.copied),text);exported.push(text);assert(/^[A-Za-z0-9_-]+$/.test(text));assert(!/systemplot|https?:|www\./i.test(text));assert.equal(await run(a,`unurl(${JSON.stringify(text)}).length`),4124);
    await screen(b,'paste');await value(b,'pasteBox',text);await run(b,'A.readNote()');assert.equal(await run(b,'st.s'),'messageRead');assert((await b.$eval('#messageLabel',e=>e.textContent)).includes('Zeewind'));assert.equal(await b.$('#messageBody img'),null);
    const body=await b.$eval('#messageBody',e=>e.textContent);assert(kind==='red'?body.includes('Kom naar'):kind==='meeting'?body.includes('Proefplein')&&body.includes('14:30'):body.includes('Proef <img'));
   }
   assert.equal(new Set(exported.map(x=>x.length)).size,1);assert.equal(await b.evaluate(()=>localStorage.getItem('tafel-opslag-2')),localBefore,'Messages must not persist');
   await screen(c,'make');await value(c,'groupName','Vreemde proeftafel');await c.click('#make button');await c.waitForSelector('#codeRed');const foreign=await run(c,"makeMessage(st.cur,'Vreemd proefbericht')");await screen(b,'paste');await value(b,'pasteBox',foreign);await run(b,'A.readNote()');assert.equal(await run(b,'st.s'),'paste');assert.equal(await b.$eval('#wordPrompt',e=>e.hidden),false);await value(b,'readWord','verkeerd proef woord');await run(b,'A.readWithWord()');assert.equal(await b.$eval('#toast',e=>e.textContent),lang==='nl'?'Dit bericht is niet voor jou.':'This message is not for you.');
   // v38: four independent identities, two tables; no fixture key sharing.
   const capture=async(p,name)=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`overflow ${name}`);if(process.env.SYSTEMPLOT_SCREENSHOTS){fs.mkdirSync(process.env.SYSTEMPLOT_SCREENSHOTS,{recursive:true});await p.screenshot({path:require('node:path').join(process.env.SYSTEMPLOT_SCREENSHOTS,`${lang}-${width}-${name}.png`),fullPage:true})}};
   const secondGid=await run(c,'st.cur');await run(c,'A.invite()');await scan(d,await run(c,'qrURL'));await run(d,'dismissParty()');
   // A joins the second table; C and D remain outside the first for access tests.
   await scan(a,await run(c,'qrURL'));await run(a,'dismissParty()');
   const keyB=await run(b,'compressedEncryptionKey(st.encKey)');
   assert.equal(await run(a,`kringGegevens.get(${JSON.stringify(gid)}).encKeys[${JSON.stringify(idB)}]`),keyB,'Booking carries the signed encryption key');
   assert.equal(await run(d,`kringGegevens.get(st.cur).encKeys[${JSON.stringify(idC)}]`),await run(c,'compressedEncryptionKey(st.encKey)'),'Invitation carries host encryption key');
   await run(d,'A.scan()');for(const url of await run(a,'syncQRs([])'))await scan(d,url);
   assert.equal(await run(d,`kringGegevens.get(st.cur).encKeys[${JSON.stringify(idA)}]`),await run(a,'compressedEncryptionKey(st.encKey)'),'Update carries own encryption key without a booking');
   // Migration generates a second pair once, and encrypted backups preserve it.
   assert.deepEqual(await run(b,`(async()=>{const old={...st};delete old.encKey;const first=await leesToestand(old),again=await leesToestand(first.toestand),saved=await leesToestand(st);return {generated:!!first.toestand.encKey.d,same:first.toestand.encKey.d===again.toestand.encKey.d,preserved:saved.toestand.encKey.d===st.encKey.d}})()`),{generated:true,same:true,preserved:true});
   const target={mode:'person',gids:[gid],id:idB};
   // Simulated Safari rejects compressed raw keys. Both ECDH import paths must decompress.
   for(const p of [a,b])await run(p,`window.ecdhImports=0;window.savedImport=crypto.subtle.importKey;crypto.subtle.importKey=function(format,data,algorithm,...rest){if(format==='raw'&&algorithm.name==='ECDH'){if(data.byteLength!==65)throw new DOMException('Uncompressed key required','DataError');window.ecdhImports++}return window.savedImport.call(this,format,data,algorithm,...rest)}`);
   const personal=await run(a,`makeRecipientMessage(${JSON.stringify(target)},'Proef persoonlijk')`);
   assert.equal((await run(b,`readMessage(${JSON.stringify(personal)})`)).message,'Proef persoonlijk');
   assert.equal(await run(c,`readMessage(${JSON.stringify(personal)}).then(()=>false,()=>true)`),true,'Another member of the same table cannot read a personal message');
   assert.equal(await run(a,`readMessage(${JSON.stringify(personal)}).then(()=>false,()=>true)`),true,'Sender has no implicit personal access');
   for(const p of [a,b]){assert(await p.evaluate(()=>window.ecdhImports)>0);await run(p,'crypto.subtle.importKey=window.savedImport')}
   const single=await run(a,`makeRecipientMessage({mode:'table',gids:[${JSON.stringify(gid)}]},'Proef tafel')`);
   assert.equal((await run(b,`readMessage(${JSON.stringify(single)})`)).message,'Proef tafel');assert.equal(await run(d,`readMessage(${JSON.stringify(single)}).then(()=>false,()=>true)`),true);
   // Ensure C really is outside table 1 for the remainder of this access matrix.
   const savedC=await run(c,`({k:st.k[${JSON.stringify(gid)}],g:kringGegevens.get(${JSON.stringify(gid)})})`);
   await run(c,`delete st.k[${JSON.stringify(gid)}];st.kies=st.kies.filter(id=>id!==${JSON.stringify(gid)});kringGegevens.delete(${JSON.stringify(gid)})`);
   assert.equal(await run(c,`readMessage(${JSON.stringify(single)}).then(()=>false,()=>true)`),true);
   // Code red carries no table meaning: each reader uses only the matched local table.
   const redOne='Proef noodinstructie tafel 1',redTwo='Proef noodinstructie tafel 2';
   for(const [p,table,meaning] of [[a,gid,redOne],[a,secondGid,redTwo],[b,gid,redOne],[c,secondGid,redTwo],[d,secondGid,redTwo]])await run(p,`saveBookGroup(${JSON.stringify(table)},{...kringGegevens.get(${JSON.stringify(table)}),codeRedText:${JSON.stringify(meaning)}})`);
   for(const mode of ['table','tables']){
    const redPacket=await run(a,`makeRecipientMessage({mode:${JSON.stringify(mode)},gids:${JSON.stringify(mode==='table'?[gid]:[gid,secondGid])}},'','red')`);
    for(const [p,meaning] of mode==='table'?[[b,redOne]]:[[b,redOne],[c,redTwo],[d,redTwo]]){
     await screen(p,'paste');await value(p,'pasteBox',redPacket);await run(p,'A.readNote()');
     assert.equal(await run(p,'st.s'),'messageRead');assert.equal(await p.$eval('#messageBody',e=>e.textContent),meaning);
    }
    await run(b,`saveBookGroup(${JSON.stringify(gid)},{...kringGegevens.get(${JSON.stringify(gid)}),codeRedText:''})`);
    assert.equal((await run(b,`readMessage(${JSON.stringify(redPacket)})`)).message,lang==='nl'?'Code rood':'Code red','Missing local meaning uses the reader language');
    await run(b,`saveBookGroup(${JSON.stringify(gid)},{...kringGegevens.get(${JSON.stringify(gid)}),codeRedText:${JSON.stringify(redOne)}})`);
   }
   const personalRed=await run(a,`makeRecipientMessage(${JSON.stringify(target)},'','red')`);
   assert.equal((await run(b,`readMessage(${JSON.stringify(personalRed)})`)).message,redOne,'Personal code red keeps the shared table meaning');
   const many=await run(a,`makeRecipientMessage({mode:'tables',gids:${JSON.stringify([gid,secondGid])}},'Proef meer tafels')`);
   for(const p of [b,c,d]){await screen(p,'paste');await value(p,'pasteBox',many);await run(p,'A.readNote()');assert.equal(await run(p,'st.s'),'messageRead');assert.equal(await p.$eval('#messageLabel',e=>e.textContent),lang==='nl'?'Voor 2 van je tafels, van Zeewind':'For 2 of your tables, from Zeewind');assert(await p.$('.closed#messageLabel'))}
   await screen(b,'paste');await value(b,'pasteBox',personal);await run(b,'A.readNote()');assert.equal(await b.$eval('#messageLabel',e=>e.textContent),lang==='nl'?'Alleen voor jou, van Zeewind':'Only for you, from Zeewind');
   await screen(b,'paste');await value(b,'pasteBox',single);await run(b,'A.readNote()');assert.equal(await b.$eval('#messageLabel',e=>e.textContent),lang==='nl'?'Voor tafel Proeftafel, van Zeewind':'For table Proeftafel, from Zeewind');
   // All six audience choices via actual controls; invalid kinds are absent and rejected by API too.
   await run(a,`st.cur=${JSON.stringify(gid)};A.secretFor()`);assert.equal(await run(a,'st.s'),'recipients');assert.equal(await a.$$('.audience.closed [data-a=chooseRecipient]').then(x=>x.length),3);assert.equal(await a.$$('.audience.open [data-a=chooseRecipient]').then(x=>x.length),2);await capture(a,'recipients');
   await a.click('[data-v=person][data-a=chooseRecipient]');await a.click(`[data-a=recipientPerson][data-v="${gid}|${idB}"]`);assert.equal(await a.$eval('.audience',e=>e.textContent),lang==='nl'?'Alleen Maanlicht kan dit lezen.':'Only Maanlicht can read this.');assert.equal(await a.$('#secretKind option[value=meeting]'),null);
   await run(a,'A.secretFor()');await a.click('[data-v=table][data-a=chooseRecipient]');await a.click(`[data-a=recipientTable][data-v="${gid}"]`);assert(await a.$('#secretKind option[value=meeting]'));
   await run(a,'A.secretFor()');await a.click('[data-v=tables][data-a=chooseRecipient]');await a.click('[name=recipientTable]');await capture(a,'recipient-picker');await a.click('[data-a=confirmRecipients]');assert.equal(await run(a,'recipient.gids.length'),1);await capture(a,'recipient-tables');assert.equal(await a.$('#secretKind option[value=meeting]'),null);
   await run(a,'A.secretFor()');await a.click('[data-v=tables][data-a=chooseRecipient]');await a.click('#allTables');await a.click('[data-a=confirmRecipients]');assert.deepEqual((await run(a,'recipient.gids')).sort(),[gid,secondGid].sort());
   for(const mode of ['word','public']){await run(a,'A.secretFor()');await a.click(`[data-v=${mode}][data-a=chooseRecipient]`);assert.deepEqual(await a.$$eval('#secretKind option',es=>es.map(e=>e.value)),['message']);for(const kind of ['meeting','red'])assert.equal(await run(a,`makeRecipientMessage({mode:${JSON.stringify(mode)}},'Proef',${JSON.stringify(kind)},'drie losse woorden').then(()=>false,()=>true)`),true)}
   await run(a,'A.secretFor();A.chooseRecipient("word")');await value(a,'messageBox','Proef met een woord');await value(a,'sendWord','twee woorden');await a.click('[data-a=encryptMessage]');await a.waitForFunction(()=>document.querySelector('#toast').textContent===window.testRun('t("threeWords")'));assert.equal(await a.$eval('#messageOutput',e=>e.value),'');
   await value(a,'sendWord','drie losse woorden');await run(a,'A.encryptMessage()');const wordPacket=await a.$eval('#messageOutput',e=>e.value);await capture(a,'recipient-word');
   await screen(d,'paste');await value(d,'pasteBox',wordPacket);await run(d,'A.readNote()');assert.equal(await d.$eval('#wordPrompt',e=>e.hidden),false);await value(d,'readWord','drie foute woorden');await run(d,'A.readWithWord()');assert.equal(await run(d,'st.s'),'paste');assert.equal(await d.$eval('#toast',e=>e.textContent),lang==='nl'?'Dit bericht is niet voor jou.':'This message is not for you.');await value(d,'readWord','  drie   losse woorden  ');await run(d,'A.readWithWord()');assert(await d.$('.open#messageLabel'));assert.equal(await d.$eval('#messageLabel',e=>e.textContent),lang==='nl'?'Met het woord':'With the word');
   await run(a,'A.secretFor();A.chooseRecipient("public")');await value(a,'messageBox','Proef openbaar');await run(a,'window.publicPending=A.encryptMessage();void 0');await a.waitForSelector('dialog');await a.click('dialog button[value=no]');await run(a,'window.publicPending');assert.equal(await a.$eval('#messageOutput',e=>e.value),'');await run(a,'window.publicPending=A.encryptMessage();void 0');await a.waitForSelector('dialog');await a.click('dialog button[value=yes]');await run(a,'window.publicPending');const publicPacket=await a.$eval('#messageOutput',e=>e.value);
   // User without any tables can open the public message.
   const dState=await run(d,'({k:st.k,kies:st.kies,cur:st.cur})');await run(d,'st.k={};st.kies=[];st.cur=null');await screen(d,'paste');await value(d,'pasteBox',publicPacket);await run(d,'A.readNote()');assert.equal(await d.$eval('#messageBody',e=>e.textContent),'Proef openbaar');assert.equal(await d.$eval('#messageLabel',e=>e.textContent),lang==='nl'?'Openbaar bericht':'Public message');assert(await d.$('.open#messageLabel'));await capture(d,'recipient-public-read');await run(d,`Object.assign(st,${JSON.stringify(dState)})`);
   assert.equal(new Set([personal,single,wordPacket,publicPacket].map(s=>s.length)).size,1,'Same opaque size for all single recipients');
   for(const packet of [personal,single,many,wordPacket,publicPacket]){assert(/^[A-Za-z0-9_-]+$/.test(packet));assert(!/systemplot|https?:|www\./i.test(packet))}
   const changed=personal.slice(0,-12)+(personal.at(-12)==='A'?'B':'A')+personal.slice(-11);assert.equal(await run(b,`readMessage(${JSON.stringify(changed)}).then(()=>false,()=>true)`),true);
   // 6/24/25 boundaries use genuine distinct table keys, not repeated slots.
   const tiers=await run(a,`(async()=>{const added=[];try{for(let i=0;i<25;i++){const gid='g-'+i.toString(16).padStart(32,'0');st.k[gid]={kring:{sleutel:random64(32)}};kringGegevens.set(gid,{naam:'Proef '+i});added.push(gid)}const out=[],readable=[];for(const n of [1,2,6,7,24]){const value=await makeRecipientMessage({mode:'tables',gids:added.slice(0,n)},'Proef');out.push(unurl(value).length);const before=st.kies;try{st.kies=[added[n-1]];readable.push((await readMessage(value)).message==='Proef')}finally{st.kies=before}}const rejected=await makeRecipientMessage({mode:'tables',gids:added},'Proef').then(()=>false,e=>e.message==='tooManyTables');return {out,rejected,readable}}finally{for(const gid of added){delete st.k[gid];kringGegevens.delete(gid)}}})()`);assert.deepEqual(tiers,{out:[4124,4636,4636,8220,8220],rejected:true,readable:[true,true,true,true,true]});
   // Actual historic v35-v37 envelope writers, unchanged encrypted JSON and fixed padding.
   for(const version of [35,36,37]){const legacy=await run(a,`envelope(${JSON.stringify(gid)},{secret:1,kind:'message',sender:st.alias,text:'Proef versie ${version}'})`);assert.equal((await run(b,`readMessage(${JSON.stringify(legacy)})`)).message,'Proef versie '+version)}
   // Reconstitute C's first-table fixture for the remaining regression suites.
   await run(c,`st.k[${JSON.stringify(gid)}]=${JSON.stringify(savedC.k)};st.kies.push(${JSON.stringify(gid)});kringGegevens.set(${JSON.stringify(gid)},${JSON.stringify(savedC.g)})`);
   for(const p of [a,b,c])await run(p,`st.cur=${JSON.stringify(gid)}`);
   // Clipboard read at click and fallback when permission fails.
   await run(b,`Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>${JSON.stringify(exported[0])}}})`);await run(b,'A.openMessage()');assert.equal(await run(b,'st.s'),'messageRead');await run(b,"Object.defineProperty(navigator,'clipboard',{configurable:true,value:{readText:async()=>{throw Error('denied')}}})");await run(b,'A.openMessage()');assert(await b.$('#pasteBox'));
  }
  if(mode==='all'||mode==='legacy'){
   // 11. Version-30 format: absent codeRedText + signed confirmations survives load, group encryption and backup.
   // Serializer copied from version 30: no codeRedText field and unchanged format 5.
   const oldPack=`async(g,sleutel)=>{const key=await crypto.subtle.importKey('raw',from64(sleutel),'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),a=readAppointment(g.afspraak),gegevens={naam:g.naam,sym:g.sym,seq:readSeq(g),a:[a.versie,a.plek,a.datum,a.tijd,a.terugval],...((g.boek||[]).length?{boek:await checkBook(g.boek)}:{}),b:Object.entries(g.boekSleutels||{}).map(([id,k])=>[id,k.x,k.y])},data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(gegevens)));return {sleutel,iv:bytes64(iv),data:bytes64(data)}}`;
   const result=await run(a,`(async()=>{const original=kringGegevens.get(st.cur),first=original.boek[0],confirmation={pub:publicKey(st.key),sig:await bookSign(confirmBody(first,st.memberId))},old={...original,boek:original.boek.map((r,i)=>i===0?{...r,confirmations:{...r.confirmations,[st.memberId]:confirmation}}:r)};delete old.codeRedText;const packV30=${oldPack};const packed=await packV30(old,st.k[st.cur].kring.sleutel),snapshot={...st,k:{...st.k,[st.cur]:{...st.k[st.cur],kring:packed}}};const read=await leesToestand(snapshot),restored=read.gegevens.get(st.cur);const backupPacket=JSON.parse(await backup('reserve-proef-123',JSON.stringify(snapshot))),key=await reserveKey('reserve-proef-123',from64(backupPacket.zout)),decoded=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(backupPacket.iv)},key,from64(backupPacket.data))));const again=await leesToestand(decoded);return {same:JSON.stringify(restored.boek)===JSON.stringify(old.boek),red:restored.codeRedText,backup:JSON.stringify(again.gegevens.get(st.cur).boek)===JSON.stringify(old.boek)}})()`);assert.deepEqual(result,{same:true,red:'',backup:true});
   await a.reload();await a.waitForSelector('#unlock');await a.type('#pass','proef-wachtzin-123');await a.click('#unlock button');await a.waitForSelector('#camera');assert.equal(await run(a,'st.s'),'scan');
  }
  // Both members have EUR 5 deposit; debtor repays creditor's EUR 10 credit.
  await run(b,`(async()=>{const original=kringGegevens.get(st.cur);window.beforeSettlement=original;const base=original.boek[0],make=async(fields)=>{const r={...bookBody(base),id:b64url(crypto.getRandomValues(new Uint8Array(16))),maker:st.memberId,pub:publicKey(st.key),direction:1,reverse:null,...fields};r.sig=await bookSign(bookBody(r));r.confirmations={};return r},creditor=${JSON.stringify(idA)},debtor=st.memberId;const entries=[];for(const payer of [creditor,debtor])entries.push(await make({payer,parts:[{id:payer,amount:500}],total:500,type:'deposit'}));entries.push(await make({payer:creditor,parts:[{id:debtor,amount:1000}],total:1000,type:'debt'}));await saveBookGroup(st.cur,{...original,boek:entries});window.oldConfirm=askConfirm;window.confirmationsAsked=0;askConfirm=async()=>{window.confirmationsAsked++;return false};ga('book')})()`);
  assert.deepEqual(await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'),{EUR:{[idB]:-1000,[idA]:1000}});
  assert.equal(await run(b,`checkOverDeposit(kringGegevens.get(st.cur).boek,1600,${JSON.stringify(idA)},'EUR')`),-100,'Real excess repayment still warns');
  assert.equal(await run(b,`checkOverDeposit(kringGegevens.get(st.cur).boek,100,${JSON.stringify(idB)},'EUR')`),-600,'Real debtor excess still warns');
  await run(b,"$('bookKind').value='settled';updateBookKind()");await value(b,'amount','10');await b.select('#from',idB);await b.select('#to',idA);await run(b,"bookSubmit('settled')");assert.equal(await b.evaluate(()=>window.confirmationsAsked),0);assert.equal(await run(b,'st.s'),'showQRs');
  assert.deepEqual(await run(b,'bookBalances(kringGegevens.get(st.cur).boek)'),{EUR:{[idB]:0,[idA]:0}});
  // Payer sharing an expense builds credit, even when their own share exceeds deposit.
  await screen(b,'book');await value(b,'amount','30');await value(b,'payer',idB);await run(b,`document.querySelectorAll('[name=shared]').forEach(e=>e.checked=e.value===st.memberId)`);await run(b,"bookSubmit('expense')");assert.equal(await b.evaluate(()=>window.confirmationsAsked),0);assert.equal(await run(b,'st.s'),'showQRs');
  await run(b,'askConfirm=window.oldConfirm;saveBookGroup(st.cur,window.beforeSettlement)');
  // Same camera code within a second causes one action/toast, also across an in-flight decode.
  await run(b,`(async()=>{const old=processCode;let calls=0;processCode=async()=>{calls++;await Promise.resolve()};cameraScan={value:null,at:0};await Promise.all([scanCameraCode('proef-code'),scanCameraCode('proef-code')]);window.scanCalls=calls;processCode=old})()`);assert.equal(await b.evaluate(()=>window.scanCalls),1);
  if(mode==='all'||mode==='lifecycle'){
   // Six chairs, counted once; removal rotates keys without deleting past entries.
   const prior=await run(b,"makeMessage(st.cur,'Proef voor sleutelwisseling')");
   const fullBefore=await run(b,'st.tablesFull');
   await run(b,`(async()=>{const members=[...st.k[st.cur].leden];while(members.length<6)members.push({id:random64(8),alias:'Proefstoel '+members.length,sym:'🌱',pub:null});await saveBookGroup(st.cur,kringGegevens.get(st.cur),members);ga('group')})()`);
   assert.equal(await b.$$('.members .sticker').then(x=>x.length),6);assert.equal(await b.$('[data-a=invite]'),null);assert.equal(await run(b,'st.tablesFull'),fullBefore+1);
   // Departure: show settlement first, book deposit return through an ordinary signed QR.
   const leaving=await run(b,'st.k[st.cur].leden.find(m=>m.id!==st.memberId).id');
   await run(b,`(async()=>{const base=kringGegevens.get(st.cur).boek[0],make=async(type,total)=>{const r={...bookBody(base),id:b64url(crypto.getRandomValues(new Uint8Array(16))),seq:kringGegevens.get(st.cur).seq,maker:st.memberId,pub:publicKey(st.key),payer:type==='deposit'?${JSON.stringify(leaving)}:st.memberId,parts:[{id:${JSON.stringify(leaving)},amount:total}],total,type,direction:1,reverse:null};r.sig=await bookSign(bookBody(r));r.confirmations={};return r};window.departureDeposit=await make('deposit',500);window.departureDebt=await make('debt',300);await saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boek:[window.departureDeposit,window.departureDebt]})})()`);
   const oldKey=await run(b,'st.k[st.cur].kring.sleutel');
   await run(b,`A.removeMember(${JSON.stringify(leaving)})`);assert.equal(await run(b,'st.s'),'departure');assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert((await b.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'krijgt terug':'gets back'));assert.equal(await run(b,`settlementHtml(kringGegevens.get(st.cur).boek,${JSON.stringify(leaving)})`),lang==='nl'?'krijgt terug € 2,00':'gets back €2.00');
   if(process.env.SYSTEMPLOT_SCREENSHOTS){fs.mkdirSync(process.env.SYSTEMPLOT_SCREENSHOTS,{recursive:true});await b.screenshot({path:require('node:path').join(process.env.SYSTEMPLOT_SCREENSHOTS,`${lang}-${width}-departure.png`),fullPage:true})}
   await run(b,'A.departureDeposit()');await value(b,'amount','5');await run(b,"bookSubmit('depositSettled')");assert.equal(await run(b,'st.s'),'showQRs');assert.equal(await run(b,`depositBalances(kringGegevens.get(st.cur).boek).EUR[${JSON.stringify(leaving)}]`),0);assert.equal(await run(b,'st.k[st.cur].kring.sleutel'),oldKey);assert(await b.$('[data-a=resumeDeparture]'));
   await run(a,'A.scan()');await scan(a,await run(b,'qrURL'));assert.equal(await run(a,`kringGegevens.get(${JSON.stringify(gid)}).boek.at(-1).direction`),-1);
   await run(b,'A.resumeDeparture()');await run(b,'A.departureBook()');await value(b,'amount','3');await run(b,"bookSubmit('settled')");assert.equal(await run(b,'st.s'),'showQRs');assert.equal(await run(b,`bookBalances(kringGegevens.get(st.cur).boek).EUR[${JSON.stringify(leaving)}]`),0);assert.equal(await run(b,'st.k[st.cur].kring.sleutel'),oldKey);
   await run(b,`(async()=>{const r={...bookBody(window.departureDebt),id:b64url(crypto.getRandomValues(new Uint8Array(16))),total:1000,parts:[{id:${JSON.stringify(leaving)},amount:1000}]};r.sig=await bookSign(bookBody(r));r.confirmations={};await saveBookGroup(st.cur,{...kringGegevens.get(st.cur),boek:[window.departureDeposit,r]});A.resumeDeparture()})()`);
   assert.equal(await run(b,`settlementHtml(kringGegevens.get(st.cur).boek,${JSON.stringify(leaving)})`),lang==='nl'?'tekort € 5,00':'shortfall €5.00');
   await run(b,'A.departureBook()');assert.equal(await b.$eval('#memo',e=>e.value),(lang==='nl'?'Eindafrekening ':'Final settlement ')+await run(b,`memberName(${JSON.stringify(leaving)})`));assert.equal(await b.$eval('#bookKind',e=>e.value),'settled');assert.equal(await b.$eval('#from',e=>e.value),leaving);await run(b,'A.resumeDeparture()');
   const count=await run(b,'kringGegevens.get(st.cur).boek.length');await run(b,"window.removing=A.finishDeparture();void 0");await b.waitForSelector('dialog');await b.click('dialog button[value=yes]');await run(b,'window.removing');
   assert.notEqual(await run(b,'st.k[st.cur].kring.sleutel'),oldKey);assert.equal(await run(b,'kringGegevens.get(st.cur).boek.length'),count);await screen(b,'ledger');assert((await b.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'vertrokken':'departed'));assert((await b.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'tekort € 5,00':'shortfall €5.00'));
   // A historical debtor can still be settled through Kas without changing record format.
   const beforeFormerPayment=await run(b,'kringGegevens.get(st.cur)');await run(b,'A.settlePayment(0)');assert.equal(await run(b,'st.s'),'showQRs');assert.equal(await run(b,'decodeBookQR(qrURL).then(r=>r.type)'),'debt');assert.equal((await run(b,'paymentPlan(kringGegevens.get(st.cur).boek)')).length,0);await run(b,`saveBookGroup(st.cur,${JSON.stringify(beforeFormerPayment)})`);
   assert.deepEqual(await run(b,'kringGegevens.get(st.cur).departed'),[leaving]);assert.deepEqual(await run(b,`(async()=>{await A.invite();const p=decode(qrURL.split('=')[1],'i');return (await kringLees({sleutel:p.k.s,iv:p.k.i,data:p.k.d})).departed})()`),[leaving]);
   // An invitation intentionally omits bookings. Preserve the departure marker until later sync supplies the debt.
   const departureInvite=await run(b,'qrURL');await run(c,`delete st.k[${JSON.stringify(gid)}];st.kies=st.kies.filter(id=>id!==${JSON.stringify(gid)});kringGegevens.delete(${JSON.stringify(gid)});st.cur=null`);await scan(c,departureInvite);await run(c,'dismissParty()');assert.deepEqual(await run(c,'kringGegevens.get(st.cur).departed'),[leaving]);assert.equal(await run(c,'kringGegevens.get(st.cur).boek.length'),0);
   await run(c,'A.scan()');for(const url of await run(b,'syncQRs(kringGegevens.get(st.cur).boek)'))await scan(c,url);await screen(c,'ledger');assert((await c.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'vertrokken':'departed'));assert((await c.$eval('#app',e=>e.textContent)).includes(lang==='nl'?'tekort € 5,00':'shortfall €5.00'));
   const membersAfter=await run(b,'JSON.stringify(st.k[st.cur].leden)');const replay=await run(b,'syncQRs(kringGegevens.get(st.cur).boek)');await run(b,'A.scan()');for(const url of replay)await scan(b,url);assert.equal(await run(b,'JSON.stringify(st.k[st.cur].leden)'),membersAfter,'Removed members stay removed after sync');
   assert.equal(await run(b,`readMessage(${JSON.stringify(prior)}).then(()=>false,()=>true)`),true);
   await run(b,"saveBookGroup(st.cur,kringGegevens.get(st.cur),[...st.k[st.cur].leden,{id:random64(8),alias:'Proefstoel nieuw',sym:'🌱',pub:null}])");assert.equal(await run(b,'st.tablesFull'),fullBefore+1);
   const fullMembers=await run(b,'JSON.stringify(st.k[st.cur].leden)');for(const url of replay)await scan(b,url);assert.equal(await run(b,'JSON.stringify(st.k[st.cur].leden)'),fullMembers);
  }
  // 12. Both languages, responsive screens, no runtime errors and no overflow.
  for(const name of ['scan','home','group','ledger','book','recipients','message','settings','backup','restore']){
   await screen(b,name);if(name==='scan'){const box=await b.$('[data-a=openMessage]').then(e=>e.boundingBox());assert(box.y+box.height<=(width===390?844:900),'Scanner actions remain visible even without camera permission')}if(process.env.SYSTEMPLOT_SCREENSHOTS){fs.mkdirSync(process.env.SYSTEMPLOT_SCREENSHOTS,{recursive:true});await b.screenshot({path:require('node:path').join(process.env.SYSTEMPLOT_SCREENSHOTS,`${lang}-${width}-${name}.png`),fullPage:true})}assert.equal(await b.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`overflow ${name} ${width}`);assert(!(await b.$eval('#app',e=>e.textContent)).includes('undefined'),name);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  assert.equal(await run(b,"Object.keys(L.nl).filter(key=>typeof L.en[key]==='undefined').length"),0);
  if(mode==='all'||mode==='lifecycle'){await run(b,"hiddenAt=Date.now()-LOCK_AFTER;document.dispatchEvent(new Event('visibilitychange'))");assert.equal(await run(b,'st.s'),'lock');assert.equal(await run(b,'opslagKey'),null);assert.equal(await run(b,'kringGegevens.size'),0)}
  console.log(`PASS ${mode}: ${lang} ${width}×${width===390?844:900}`);
  for(const context of contexts)await context.close();
 }
 // Offline release contract: all assets exist, installation is local, update stays explicit.
 const sw=fs.readFileSync('sw.js','utf8');assert(sw.includes("VERSION = '38'"));assert(source.includes('const VERSION=38;'));assert(sw.includes("event.data?.type === 'ACTIVATE_UPDATE'"));assert(sw.includes('cache.match'));
 const assets=sw.match(/const ASSETS = \[([\s\S]*?)\];/)[1].match(/'([^']+)'/g).map(s=>s.slice(1,-1));for(const asset of assets)assert(fs.existsSync(asset));
 if(mode==='all'||mode==='lifecycle')await offlineTest(browser);
 }finally{await browser.close()}
}
async function offlineTest(browser){
 const http=require('node:http'),path=require('node:path');let revision=37;
 const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://localhost').pathname;const name=pathname==='/'?'index.html':pathname.slice(1);if(name.includes('..')||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return}res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type',name.endsWith('.html')?'text/html':name.endsWith('.js')?'application/javascript':name.endsWith('.json')?'application/json':name.endsWith('.woff2')?'font/woff2':'application/octet-stream');res.end(name==='sw.js'?fs.readFileSync(name,'utf8').replace("VERSION = '38'",`VERSION = '${revision}'`):fs.readFileSync(name))});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const context=await browser.createBrowserContext(),p=await context.newPage();
 try{await p.goto(`http://127.0.0.1:${server.address().port}/`);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller);revision=38;await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});await p.waitForSelector('#update:not([hidden])');assert.equal(await p.evaluate(()=>document.querySelector('#update-button').disabled),false);await p.click('#update-button');await p.waitForFunction(async()=>!(await caches.keys()).includes('tafel-offline-37'));await p.setOfflineMode(true);await p.reload();await p.waitForSelector('#camera');assert.equal(await p.evaluate(()=>document.body.dataset.screen),'scan');console.log('PASS offline installation, explicit update and offline reload');
 }finally{await context.close();await new Promise(resolve=>server.close(resolve))}
}
module.exports=suite;
if(require.main===module)suite(process.argv[2]||'all').catch(e=>{console.error(e);process.exitCode=1});
