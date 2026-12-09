'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const sandbox={console,Promise};sandbox.globalThis=sandbox;vm.createContext(sandbox);
for(const file of ['data/mock-data.js','services/demo-policy.js','services/api.js']){
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file});
}
const api=sandbox.WakeelAPI,p=sandbox.WakeelDemoPolicy;
assert(api&&p,'classic JS global objects');
let checked=0;
function check(condition,msg){assert(condition,msg);checked++;}
function shape(r){check(r&&typeof r.success==='boolean','success boolean');check(Object.hasOwn(r,'data')&&Object.hasOwn(r,'error')&&Object.hasOwn(r,'meta'),'envelope keys');if(!r.success)check(typeof r.error?.code==='string'&&typeof r.error?.message==='string'&&Object.hasOwn(r.error,'fieldErrors'),'error shape');}
(async()=>{
 check(!('localStorage' in sandbox)&&!('sessionStorage' in sandbox),'no browser storage required');
 check(p.access('client','transactions:create').allowed,'client creates');
 check(!p.access('agent','transactions:create').allowed,'agent cannot create client request');
 check(!p.transition('transaction','completed','published','client').allowed,'no reverse completion');
 const r=api.transactions.list();check(r instanceof Promise,'promise return');const initial=await r;shape(initial);check(Array.isArray(initial.data),'transaction list');
 const denied=await api.transactions.create({title:'x'},'agent');shape(denied);check(denied.error.code==='FORBIDDEN','permission denial');
 const invalid=await api.transactions.create(null);shape(invalid);check(invalid.error.code==='VALIDATION_ERROR','input validation');
 const created=await api.transactions.create({title:'Contract test',status:'draft'},'client');shape(created);check(created.success,'create transaction');check(typeof created.data.id==='string','string id');
 const found=await api.transactions.getById(created.data.id);shape(found);check(found.data.title==='Contract test','read created');
 found.data.title='EXTERNAL';const again=await api.transactions.getById(created.data.id);check(again.data.title==='Contract test','defensive clone');
 const dupe=await api.transactions.create({id:created.data.id,title:'bad'});shape(dupe);check(dupe.error.code==='CONFLICT','duplicate blocked');
 const reset=await api.resetDemo();shape(reset);check(reset.success,'reset returns success');const missing=await api.transactions.getById(created.data.id);shape(missing);check(missing.error.code==='NOT_FOUND','reset removes creation');
 const badLogin=await api.auth.login('nobody@example.invalid','wrong');shape(badLogin);check(badLogin.error.code==='UNAUTHORIZED','login fails');
 const accounts=sandbox.WakeelMockData.demoAccounts;const good=await api.auth.login(accounts[0].email,accounts[0].password);shape(good);check(good.success,'demo login');check(!('password' in good.data),'no password in auth response');
 const logout=await api.auth.logout();shape(logout);check((await api.auth.getCurrentUser()).data===null,'logout clears memory');
 check(!/\b(?:localStorage|sessionStorage|BroadcastChannel)\b/.test(fs.readFileSync(path.join(root,'services/api.js'),'utf8').replace(/\/\/[^\n]*/g,'')),'no storage APIs in api implementation');
 console.log('api-contract.test.cjs: PASS ('+checked+' assertions)');
})().catch(e=>{console.error(e);process.exitCode=1;});
