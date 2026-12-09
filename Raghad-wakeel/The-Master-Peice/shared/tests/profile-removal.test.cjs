const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const storage=new Map(),c={console,Date,Intl,URL,JSON,Math,Number,String,Boolean,Array,Object,Error,crypto:require('crypto').webcrypto,CustomEvent:class{},dispatchEvent(){},addEventListener(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};c.window=c;vm.createContext(c);
for(const file of ['account-schema.js','service-catalog.js','wakeel-data.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),c);
const D=c.WakeelData,s=D.state;s.profiles.agent.coverage=['amman'];storage.set(D.KEY,JSON.stringify(s));
assert(!Object.hasOwn(D.profile('agent'),'coverage'));
assert(!Object.hasOwn(JSON.parse(storage.get(D.KEY)).profiles.agent,'coverage'));
const p=D.profile('agent');p.phone='0791234567';p.services=['تخليص معاملات'];assert.equal(D.saveProfile('agent',p).ok,true);
assert.equal(D.profile('agent').phone,'0791234567');assert(!Object.hasOwn(D.profile('agent'),'coverage'));
console.log('PASS: old field removed from stored profile; profile saves without coverage.');

const old=D.state;old.preferences.client.marketing=true;storage.set(D.KEY,JSON.stringify(old));assert(!Object.hasOwn(D.state.preferences.client,'marketing'));assert(!Object.hasOwn(JSON.parse(storage.get(D.KEY)).preferences.client,'marketing'));assert(D.savePreferences('client',{offers:true,requests:false,payments:true,marketing:true}).ok);assert(!Object.hasOwn(D.state.preferences.client,'marketing'));assert.equal(D.state.preferences.client.requests,false);
