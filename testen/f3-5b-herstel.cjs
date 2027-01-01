// Deterministische regressies voor afbreken rondom de asynchrone opslag.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const storage=html.slice(html.indexOf('let opslagKey='),html.indexOf('const readSeq='));
const admission=html.slice(html.indexOf('// Alleen vluchtig geheugen:'),html.indexOf('S.joined='));
const setup=`
let now=1000,scheduled=[],writes=0,scanEpoch=1,gate=null,stage='',fail=false;
const Date={now:()=>now},document={hidden:false};
const setTimeout=(fn,ms)=>{scheduled.push({fn,ms});return scheduled.length},clearTimeout=()=>{};
const leeg=()=>({s:'start',taal:'nl',key:null,k:{},kies:[]});
let st={...leeg(),s:'invited',taal:'en',key:{}},kringGegevens=new Map();
const KEY='test',localStorage={getItem:()=>null,setItem:()=>{writes++},removeItem:()=>{}};
const crypto={getRandomValues:x=>x,subtle:{encrypt:async()=>{if(stage==='encrypt')await gate;if(fail)throw Error('quota');return new Uint8Array()}}};
const bytes64=()=>'',from64=()=>new Uint8Array(16),TextEncoder=class{encode(x){return x}};
const wire={g:'g-'+'12'.repeat(16),e:2000,n:'nonce',h:{i:'id',a:'Host',s:'H'},k:{s:'key',i:'iv',d:'data'}};
const decode=()=>wire,validMember=()=>true,QR_TTL=300000,MAX_MEMBERS=6;
const kringLees=async()=>{if(stage==='read')await gate;return {naam:'Group',afspraak:{}}},kringPak=async()=>({sleutel:'key'}),returnKey=async()=>({});
const publicKey=k=>k,mergeBook=async(a,b)=>[...a,...b];
const member=()=>({id:'me'}),cleanMember=x=>x,sameAppointment=()=>true;
const $=()=>null,L={en:{},nl:{}},t=x=>x,toast=()=>{},draw=()=>{},celebrate=()=>{};
const ga=s=>{scanEpoch++;st.s=s},stopCamera=()=>{scanEpoch++},urlFor=()=>'';
let qrURL='',returnName='',moment=null;
`;
function context(){const ctx=vm.createContext({URL,Uint8Array});vm.runInContext(setup+html.slice(html.indexOf('const markFull='),html.indexOf('const bytes64='))+storage+admission+`;opslagKey={};zout={};pendingAdmission={value:'https://systemplot.com/#i=abc',deadline:2000};`,ctx);return code=>vm.runInContext(code,ctx)}
(async()=>{
 let run=context();assert.equal(run('expireAdmission()'),false);assert.equal(run('scheduled.at(-1).ms'),1000);
 run('now=2000;expireAdmission()');assert.equal(run("st.s==='expired'&&st.taal==='en'&&!st.key&&!opslagKey&&!zout&&!pendingAdmission&&admissionTimer===null"),true);
 for(const stage of ['read','encrypt'])for(const cancel of ['hidden','epoch','expired']){
  run=context();run(`stage='${stage}';let release;gate=new Promise(r=>release=r);let task=processCode(pendingAdmission.value,pendingAdmission);`);
  // Laat de route de gekozen await bereiken.
  for(let i=0;i<20;i++)await Promise.resolve();
  run(cancel==='hidden'?'document.hidden=true':cancel==='epoch'?'scanEpoch++':'now=2000;expireAdmission()');
  run('release()');await run('task');
  assert.equal(run('writes'),0,stage+' '+cancel);
  assert.equal(run("!opslagKey&&!zout&&!st.key&&!pendingAdmission&&admissionTimer===null&&st.taal==='en'"),true);
 }
 run=context();run('fail=true');await run('processCode(pendingAdmission.value,pendingAdmission)');assert.equal(run('writes===0&&!st.key&&!opslagKey&&!pendingAdmission'),true);
 run=context();await run('processCode(pendingAdmission.value,pendingAdmission)');assert.equal(run("writes===1&&st.s==='joined'&&joinedFromInvite&&!pendingAdmission&&admissionTimer===null"),true);
 run('joinedFromInvite=true;st.s="scan"');await run("processCode('https://systemplot.com/#i=abc')");assert.equal(run('joinedFromInvite'),false);
 console.log('PASS: timer, taalbehoud, verloop/tabwissel tijdens lezen en opslaan, opslagfout en beide deelnameroutes');
})().catch(e=>{console.error(e);process.exitCode=1});
