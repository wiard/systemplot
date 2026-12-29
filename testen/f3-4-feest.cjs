const puppeteer=require(process.env.SYSTEMPLOT_PUPPETEER||'puppeteer');
const assert=require('node:assert/strict');
const url=process.env.SYSTEMPLOT_URL||'http://localhost:8015';
(async()=>{const browser=await puppeteer.launch({headless:true,args:['--no-sandbox']});try{
for(const width of [390,360])for(const language of ['nl','en']){
const context=await browser.createBrowserContext(),p=await context.newPage(),errors=[];
p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width,height:width===390?844:640});await p.evaluateOnNewDocument(l=>Object.defineProperty(navigator,'language',{get:()=>l}),language);await p.goto(url);
const snap=async name=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow');await p.screenshot({path:`/tmp/feest-${language}-${width}-${name}.png`,fullPage:true});};
await p.evaluate(()=>document.fonts.ready);assert(await p.evaluate(()=>document.fonts.check('16px Bagel')&&document.fonts.check('16px Pretendard')));await snap('start');
await p.click('[data-v=you]');await snap('you');await p.type('#alias','Alpha');await p.type('#pass','twaalf-tekens-123');await p.click('#you button');await p.waitForSelector('[data-v=make]');await snap('home');
await p.click('[data-v=make]');await snap('make');await p.type('#groupName','Feestgroep');await p.click('#make button');await p.waitForSelector('#appointment');await snap('group');
await p.click('[data-a=invite]');await p.waitForSelector('.qr');await snap('invite');await p.click('[data-v=group]');await p.click('[data-v=home]');await p.click('[data-v=settings]');await snap('settings');await p.click('[data-v=backup]');await snap('backup');await p.click('[data-v=settings]');await p.click('[data-v=restore]');await snap('restore');
// Render production screens using the actual event handlers; no saved test data.
await p.evaluate(()=>{document.querySelector('[data-v=settings]').click();document.querySelector('[data-v=home]').click();document.querySelector('[data-a=scan]').click()});await snap('scan');
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));const now=Date.now;Date.now=()=>now()+300001;Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));Date.now=now});await p.waitForSelector('#unlock');await snap('lock');
await p.evaluate(()=>localStorage.clear());await p.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1');await p.goto(url+'/#i=test');await p.waitForSelector('[data-v=you]');await snap('install');
// The success overlay is exercised through QR in the existing two-phone regression.
assert.deepEqual(errors,[]);await context.close();console.log(`PASS feest ${language} ${width}`);
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
