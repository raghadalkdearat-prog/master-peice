'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const saved=new Map();let localReads=0;
function boot(){
 const s={Promise,JSON,Array,Object,Number,String,Date,sessionStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}};
 Object.defineProperty(s,'localStorage',{get(){localReads++;throw Error('legacy accessed');}});
 s.globalThis=s;vm.createContext(s);
 for(const p of ['shared/data/mock-data.js','shared/services/demo-policy.js','a3-3-preview/preview-storage.js','shared/services/api.js'])vm.runInContext(read(p),s,{filename:p});
 return s.WakeelAPI;
}
(async()=>{
 let api=boot();const initial=(await api.transactions.list()).data.length;
 const created=await api.transactions.create({previewOnly:true,owner:'client-1',type:'transaction',status:'published',title:'A3-3E acceptance',description:'Demo process only'},'client');
 assert.equal(created.success,true);const id=created.data.id;
 const a=await api.offers.create(id,{agent:'agent-1',price:85,days:3,notes:'عرض أول لاختبار القبول والدفع'},'agent');
 const b=await api.offers.create(id,{agent:'agent-1',price:90,days:4,notes:'عرض ثان للتحقق من الرفض'},'agent');
 assert.equal(a.success,true);assert.equal(b.success,true);
 assert.equal((await api.demoCheckout.acceptOfferAndInvoice(id,'missing','client')).success,false);
 assert.equal((await api.payments.listByTransaction(id)).data.length,0);
 assert.equal((await api.demoCheckout.acceptOfferAndInvoice(id,a.data.id,'agent')).success,false);
 let result=await api.demoCheckout.acceptOfferAndInvoice(id,a.data.id,'client');
 assert.equal(result.success,true);assert.equal(result.data.transaction.status,'awaiting-payment');
 assert.equal(result.data.payment.amount,86);assert.equal(result.data.payment.serviceFee,1);
 assert.equal(result.data.payment.status,'pending');assert.equal(result.data.payment.demoOnly,true);
 assert.equal((await api.offers.getById(b.data.id)).data.status,'rejected');
 assert.equal((await api.demoCheckout.acceptOfferAndInvoice(id,b.data.id,'client')).success,false);
 assert.equal((await api.payments.listByTransaction(id)).data.length,1);
 const invoice=result.data.payment.id;
 assert.equal((await api.demoCheckout.confirmSimulatedPayment(id,'missing','client')).success,false);
 assert.equal((await api.demoCheckout.completeTransaction(id,'agent')).success,false);
 assert.equal((await api.demoCheckout.confirmSimulatedPayment(id,invoice,'agent')).success,false);
 result=await api.demoCheckout.confirmSimulatedPayment(id,invoice,'client');
 assert.equal(result.success,true);assert.equal(result.data.payment.status,'paid');assert.equal(result.data.transaction.status,'active');
 assert.equal((await api.demoCheckout.confirmSimulatedPayment(id,invoice,'client')).success,false);
 api=boot();assert.equal((await api.transactions.getById(id)).data.status,'active');
 assert.equal((await api.payments.listByTransaction(id)).data.length,1);
 assert.equal((await api.demoCheckout.completeTransaction(id,'client')).success,false);
 assert.equal((await api.demoCheckout.completeTransaction(id,'agent')).success,true);
 assert.equal((await api.demoCheckout.completeTransaction(id,'agent')).success,false);
 api=boot();assert.equal((await api.transactions.getById(id)).data.status,'completed');
 assert.equal((await api.transactions.list()).data.length,initial+1);
 assert.equal(localReads,0);
 for(const file of ['Master-Client-Cycle/master-request-details/request-details-api-demo.js','Master-Agent-Cycle/master-agent-request-details/request-details-api-demo.js']){
  assert.match(read(file),/demoCheckout/);
 }
 console.log('PASS A3-3E: accept -> one invoice -> simulated payment -> agent completes -> reload, duplicates and unauthorized operations rejected; zero localStorage reads');
})().catch(e=>{console.error(e);process.exitCode=1});
