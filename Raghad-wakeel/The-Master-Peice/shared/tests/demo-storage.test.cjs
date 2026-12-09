'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.resolve(__dirname, '..');
const keys = ['wakeel_workflow_v2','wakeel_admin_demo_v1','wakeel_demo_session_v1','wakeel_client_profile_demo_v1','wakeel_agent_demo_v1','wakeel_client_preferences_demo_v1','wakeel_client_requests_v1','wakeel_client_notifications_demo_v1','wakeel_client_reviews_demo_v1','wakeel_support_tickets_demo_v1','wakeel_admin_credentials_v1','wakeel_client_credentials_v1'];
let count = 0;
function ok(value, label) { assert.ok(value, label); count++; }
function equal(a,b,label) { assert.deepEqual(a,b,label); count++; }
function fakeStorage(seed={}) {
  const items = new Map(Object.entries(seed));
  const reads=[]; const removed=[];
  return {items, reads,removed,getItem(k){reads.push(k);return items.has(k)?items.get(k):null;},setItem(k,v){items.set(k,String(v));},removeItem(k){removed.push(k);items.delete(k);}};
}
function boot(sessionStorage,localStorage,withApi=false) {
  const sandbox={Promise,console,sessionStorage,localStorage};sandbox.globalThis=sandbox;vm.createContext(sandbox);
  const files=withApi?['data/mock-data.js','services/demo-policy.js','services/demo-storage.js','services/api.js']:['services/demo-storage.js'];
  for(const name of files)vm.runInContext(fs.readFileSync(path.join(base,name),'utf8'),sandbox,{filename:name});
  return sandbox;
}
(async()=>{
  const old=fakeStorage(Object.fromEntries(keys.map(k=>[k,'old'])));old.items.set('unrelated_key','keep');
  const sess=fakeStorage();const env=boot(sess,old,true);const api=env.WakeelAPI,store=env.WakeelDemoStorage;
  equal(old.removed,keys,'only twelve exact cleanup calls');
  equal(old.items.get('unrelated_key'),'keep','unrelated local key preserved');
  ok(!old.reads.length,'no legacy local values read');
  equal(sess.items.get(store.cleanupFlag),'1','one-time marker set');
  const again=store.cleanupLegacy();ok(again.alreadyDone,'repeat cleanup skipped');
  equal(old.removed.length,12,'no repeat deletion');
  ok(sess.items.has(store.storeKey),'seed saved in session');
  const created=await api.transactions.create({title:'Persistent demo',status:'draft'});
  ok(created.success,'create succeeded');
  const loaded=boot(sess,old,true);
  const exists=await loaded.WakeelAPI.transactions.getById(created.data.id);
  ok(exists.success && exists.data.title==='Persistent demo','rehydrates from session');
  const reset=await loaded.WakeelAPI.resetDemo();ok(reset.success,'reset success');
  const cleared=await loaded.WakeelAPI.transactions.getById(created.data.id);
  equal(cleared.error.code,'NOT_FOUND','reset removed added transaction');
  const afterReset=boot(sess,old,true);
  const clearedAgain=await afterReset.WakeelAPI.transactions.getById(created.data.id);
  equal(clearedAgain.error.code,'NOT_FOUND','reset persisted after reload');
  equal(old.items.get('unrelated_key'),'keep','reset leaves unrelated key');
  const failing=fakeStorage();failing.setItem=()=>{throw Error('QuotaExceededError');};
  const noSession=boot(failing,fakeStorage(Object.fromEntries(keys.map(k=>[k,'old']))),true);
  const memCreate=await noSession.WakeelAPI.transactions.create({title:'fallback'});
  ok(memCreate.success,'memory fallback accepts writes');
  const memRead=await noSession.WakeelAPI.transactions.getById(memCreate.data.id);
  ok(memRead.success,'memory fallback can read');
  equal((await noSession.WakeelAPI.demoStorageStatus()).data.mode,'memory','fallback mode reported');
  const blocked={getItem(){throw Error('SecurityError');},setItem(){throw Error('SecurityError');}};
  const blockedOld=fakeStorage(Object.fromEntries(keys.map(k=>[k,'old'])));
  const blockedEnv=boot(blocked,blockedOld,true);
  ok((await blockedEnv.WakeelAPI.transactions.list()).success,'blocked session does not crash');
  equal(blockedOld.removed.length,0,'does not clean if marker inaccessible');
  const extra=fakeStorage({'unrelated_session':'stay'});const extraEnv=boot(extra,fakeStorage(),true);
  extraEnv.WakeelDemoStorage.reset({example:1});
  equal(extra.items.get('unrelated_session'),'stay','reset keeps unrelated session keys');
  const snapshot=extraEnv.WakeelDemoStorage.snapshot();snapshot.example=5;
  equal(extraEnv.WakeelDemoStorage.snapshot().example,1,'snapshot defensive copy');
  console.log('demo-storage.test.cjs: PASS ('+count+' assertions)');
})().catch(e=>{console.error(e);process.exitCode=1;});
