const fs=require('fs'),f='The-Master-Peice/shared/tests/workflow-browser-qa.cjs';let s=fs.readFileSync(f,'utf8');
const extra=`
// Service-specific detail matrix, isolated in this test browser profile.
await go(client+"master-client-dash/client-dash.html");
const serviceIds=await evaluate(\`(()=>{
 const D=WakeelData,ok=r=>{if(!r.ok)throw Error(r.error);return r.value.id;};
 const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
 return {
 transaction:ok(D.create({ministryId:'interior',city:'irbid',departmentId:'dvld',serviceId:'dvld-1',description:'معاملة اختبار لفحص القالب الجديد.',budget:35,targetDays:7})),
 daleel:ok(D.createDaleel({title:'جلسة فحص الواجهة',applicationUrl:'https://example.com/request',targetDays:5,description:'مراجعة طلب الجلسة.'})),
 'car-marketing':ok(D.createCar({make:'تويوتا',model:'كورولا',year:2020,mileage:1000,fuel:'بنزين',condition:'جيدة',askingPrice:12000,city:'amman',area:'الجبيهة',targetDays:7,description:'تفاصيل السيارة للتحقق من العرض.',photos:[{kind:'interior',data:photo},{kind:'exterior',data:photo}]})),
 'property-marketing':ok(D.createProperty({kind:'شقة',size:140,condition:'جديد',askingPrice:80000,city:'amman',area:'الجبيهة',targetDays:7,description:'تفاصيل العقار للتحقق من العرض.',photos:[{data:photo}]}))
 };
})()\`);
for(const width of [1440,390]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});
 for(const [role,folder,detail] of [['client',client,'master-request-details'],['agent',agent,'master-agent-request-details'],['admin',admin,'master-admin-request-details']]){
  for(const [type,id] of Object.entries(serviceIds)){
   await go(folder+detail+'/request-details.html?id='+encodeURIComponent(id),role!=='admin');
   assert(await evaluate('!!document.querySelector('+JSON.stringify('[data-service="'+type+'"][data-role="'+role+'"]')+')'),'Service view '+role+' '+type+' '+width);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'Service fits '+role+' '+type+' '+width);
   if(type!=='transaction')assert(await evaluate('!document.querySelector(".service-details").textContent.includes("الميزانية")&&!document.querySelector(".service-details").textContent.includes("الوزارة")'),'No unrelated fields '+role+' '+type);
   assert(await evaluate('document.querySelectorAll(".sidebar [aria-current=page]").length===1'),'One active navigation item '+role);
   await screenshot(role+'-'+type+'-'+width);
  }
  if(width===390){await evaluate('document.querySelector(".wk-sidebar-toggle").click()');assert(await evaluate('document.querySelector(".wk-sidebar").classList.contains("is-open")'),'Mobile navigation opens '+role);await screenshot(role+'-sidebar-mobile');await evaluate('document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}))');assert(await evaluate('!document.querySelector(".wk-sidebar").classList.contains("is-open")'),'Mobile navigation closes '+role);}
 }
}
await go(client+'master-client-dash/client-dash.html');
await evaluate('document.getElementById("wkCreateRequest").click()');
assert(await evaluate('document.getElementById("wkServicePicker").open&&document.querySelectorAll("#wkServicePicker a").length===4'),'Single create button opens four services');
await screenshot('service-picker-mobile');
await evaluate('document.getElementById("wkServicePicker").close()');
`;
s=s.replace('assert(errors.length===0,"No JavaScript runtime errors");',extra+'\nassert(errors.length===0,"No JavaScript runtime errors");');fs.writeFileSync(f,s);
