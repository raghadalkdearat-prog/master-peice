const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'../..'),storage=new Map(),ctx={console,Date,Intl,URL,URLSearchParams,JSON,Math,Number,String,Boolean,Array,Object,Error,setTimeout,clearTimeout,crypto:require('crypto').webcrypto,CustomEvent:class{},dispatchEvent(){},addEventListener(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}};
ctx.window=ctx;vm.createContext(ctx);
for(const file of ['account-schema.js','service-catalog.js','wakeel-data.js','daleel-ui.js','car-ui.js','service-details.js'])vm.runInContext(fs.readFileSync(path.join(root,'shared',file),'utf8'),ctx);
ctx.WakeelFlow={money:v=>v+' د.أ',date:v=>v};
const D=ctx.WakeelData,R=ctx.WakeelServiceDetails;
const ok=r=>{assert.equal(r.ok,true,r.error);return r.value;};
const png='data:image/png;base64,aGVsbG8=';
const rows=[ok(D.create({ministryId:'interior',city:'irbid',departmentId:'dvld',serviceId:'dvld-1',description:'معاملة اختبار لعرض البيانات الفعلية.',budget:35,targetDays:7})),ok(D.createDaleel({title:'اختبار جلسة دليلك',applicationUrl:'https://example.com/request',targetDays:5,description:'وصف الجلسة'})),ok(D.createCar({make:'تويوتا',model:'كورولا',year:2020,mileage:1000,fuel:'بنزين',condition:'جيدة',askingPrice:12000,city:'amman',area:'الجبيهة',targetDays:7,description:'<img src=x onerror=alert(1)>',photos:[{kind:'interior',data:png},{kind:'exterior',data:png}]})),ok(D.createProperty({kind:'شقة',size:140,condition:'جديد',askingPrice:80000,city:'amman',area:'الجبيهة',targetDays:7,description:'وصف العقار',photos:[{data:png}]}))];
let checks=0;
for(const role of ['client','agent','admin'])for(const r of rows){
 const html=R.render(r,role);assert(html.includes('data-service="'+D.serviceType(r)+'"'));assert(html.includes('data-role="'+role+'"'));assert(html.includes(D.requestNumber(r)));assert(!html.includes('<img src=x'));assert(!html.includes('undefined'));
 if(D.serviceType(r)!=='transaction'){assert(!html.includes('<dt>الوزارة</dt>'));assert(!html.includes('الميزانية المقترحة'));}
 if(D.serviceType(r)==='daleel'){assert(html.includes('https://example.com/request'));assert(html.includes('موعد الجلسة'));assert.equal(html.includes('data-meeting-join'),false);}
 if(D.serviceType(r)==='property-marketing'){assert(html.includes('140'));assert(html.includes('80000')||html.includes('80,000'));assert(html.includes('نوع العقار'));}
 if(D.serviceType(r)==='car-marketing'){assert(html.includes('كورولا'));assert(html.includes('&lt;img'));}
 for(const status of ['draft','published','awaiting-payment','active','completed','suspended','cancelled','blocked']){const stored=D.request(r.id),old=stored.status;stored.status=status;const timeline=R.timeline(stored);assert(timeline.includes('مراحل الطلب'));if(status==='draft')assert(!timeline.includes('aria-current'));if(status==='completed')assert(!timeline.includes('upcoming'));stored.status=old;checks++;}
 checks++;
}
console.log(JSON.stringify({passed:checks,roleServiceViews:12,escapedUserContent:true}));
const request={...rows[0],status:'active',stage:2,updates:[{id:'note-a',timelineStage:'followup',text:'PRIVATE NOTE A',readBy:{}},{id:'note-b',timelineStage:'followup',text:'PRIVATE NOTE B',readBy:{}}]};
let html=R.timeline(request,'client');assert.equal((html.match(/class="stage-alert"/g)||[]).length,1);assert(html.includes('data-stage-note="note-a"'));assert(!html.includes('PRIVATE NOTE'));assert(!html.includes('stage-update'));
request.updates[0].readBy.client='read';html=R.timeline(request,'client');assert(html.includes('class="stage-alert"'));assert(html.includes('data-stage-note="note-b"'));
request.updates[1].readBy.client='read';html=R.timeline(request,'client');assert(!html.includes('class="stage-alert"'));assert(html.includes('stage-title-button'));
console.log('PASS: inline stage alert remains until all notes are read; message text is absent.');
