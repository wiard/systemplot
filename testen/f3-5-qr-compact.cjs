// Controleer de echte codec zonder browser of app-testhooks.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('const encode=(p,kind)=>'),html.indexOf('const returnKey='));
const {encode,decode}=vm.runInNewContext(source+';({encode,decode})',{
TextEncoder,TextDecoder,Uint8Array,
bytes64:b=>Buffer.from(b).toString('base64'),from64:s=>new Uint8Array(Buffer.from(s,'base64'))
});
const b64=n=>Buffer.alloc(n,17).toString('base64');
const p={g:'g-'+'12'.repeat(16),e:Date.now()+120000,n:b64(16),h:{i:b64(8),a:'Zoë 🕸️',s:'🎉'},k:{s:b64(32),i:b64(12),d:b64(96)}};
for(const [kind,value] of [['i',p],['r',{g:p.g,i:b64(12),d:b64(80)}]]){
const encoded=encode(value,kind);
assert(/^[A-Za-z0-9_-]+$/.test(encoded));
assert.equal(JSON.stringify(decode(encoded,kind)),JSON.stringify(value));
assert.throws(()=>decode(encoded.slice(0,20),kind));
assert.throws(()=>decode(encoded+'!',kind));
assert.throws(()=>decode(encoded,'x'));
console.log(`PASS ${kind}: Unicode, binaire roundtrip, ongeldige invoer; URL ${26+encoded.length} tekens`);
}
assert.throws(()=>encode({...p,e:2**48},'i'));
assert.throws(()=>encode({...p,g:'ongeldig'},'i'));
