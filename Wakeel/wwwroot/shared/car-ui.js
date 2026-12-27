(() => {"use strict";
const D=WakeelData,A=WakeelAccount,esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const label=r=>r.status==="completed"?"تم البيع":r.status==="active"?(r.saleStage==="buyer-found"?"تم العثور على مشترٍ":"قيد البحث عن مشترٍ"):null;
const additionalDetails=r=>r.description?'<div class="car-listing-description"><h4>تفاصيل إضافية من العميل</h4><p translate="no">'+esc(r.description)+'</p></div>':"";
function clientCarCard(r){
  const car=r.car;
  const title=[car.make,car.model].filter(Boolean).join(" ");
  const location=[r.city&&A.cityName(r.city),car.area].filter(Boolean).join(" · ");
  const number=new Intl.NumberFormat(document.documentElement.lang==="en"?"en-JO":"ar-JO");
  const photos=(car.photos||[]).filter(photo=>/^\/files\/\d+$/.test(photo.data));
  const specifications=[
    ["سنة الصنع",car.year],
    ["المسافة المقطوعة",car.mileage==null?null:number.format(car.mileage)+" كم"],
    ["نوع الوقود",car.fuel],
    ["حالة السيارة",car.condition],
    ["المدة من تاريخ إنشاء الطلب",WakeelServiceDetails.duration(r)]
  ];
  return '<section class="car-panel client-car-listing"><div class="client-car-overview'+(photos.length?' has-photos':'')+'">'+
    '<div class="client-car-info"><div class="client-car-heading"><div><h3>'+esc(title)+'</h3>'+
    (location?'<p>'+esc(location)+'</p>':'')+'</div>'+
    (label(r)?'<span class="client-car-stage">'+esc(label(r))+'</span>':'')+'</div>'+
    (car.askingPrice!=null?'<div class="client-car-price"><span>السعر المطلوب</span><strong>'+esc(WakeelFlow.money(car.askingPrice))+'</strong></div>':'')+
    '<dl class="client-car-specifications">'+specifications.filter(([,value])=>value!=null&&value!=="")
      .map(([name,value])=>'<div><dt>'+esc(name)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl></div>'+
    (photos.length?'<div class="client-car-photos">'+photos.map((photo,index)=>
      '<figure><img loading="lazy" src="'+esc(photo.data)+'" alt="'+esc(title+' — صورة '+(index+1))+'"></figure>').join("")+'</div>':'')+
    '</div>'+additionalDetails(r);
}
function agentCard(r){
const c=r.type==='property-marketing'?r.property:r.car,number=n=>Number(n||0).toLocaleString("en-JO"),photos=(c.photos||[]).filter(p=>/^\/files\/\d+$/.test(p.data));
const title=r.type==="property-marketing"?c.kind:c.make+" "+c.model,asset=r.type==="property-marketing"?"العقار":"السيارة";
const specs=r.type==="property-marketing"?[["نوع العقار",c.kind],["المساحة",number(c.size)+" م²"],["حالة العقار",c.condition],["الموقع",A.cityName(r.city)+" — "+c.area]]:[["سنة الصنع",c.year],["المسافة المقطوعة",number(c.mileage)+" كم"],["نوع الوقود",c.fuel],["حالة السيارة",c.condition]];
return '<section class="car-panel car-agent-listing'+(r.type==="property-marketing"?" property-listing":"")+'"><header class="car-listing-heading"><div><span class="car-service-tag">'+(r.type==="property-marketing"?"سوّق عقارك":"سوّق سيارتك")+'</span><h3>'+esc(title)+'</h3><p class="car-location">'+esc(A.cityName(r.city)+' · '+c.area)+'</p></div>'+(label(r)?'<span class="car-stage-tag">'+esc(label(r))+'</span>':'')+'</header>'+
(photos.length?'<div class="car-gallery car-listing-gallery">'+photos.map((p,i)=>'<figure><img loading="'+(i===0?'eager':'lazy')+'" src="'+esc(p.data)+'" alt="'+esc(title)+' — صورة '+(i+1)+'"></figure>').join('')+'</div>':'<div class="car-no-photos">لم تُضف صور بعد.</div>')+
'<div class="car-sale-overview"><div class="car-asking-price"><span>سعر '+asset+' المطلوب</span><strong>'+number(c.askingPrice)+' <small>د.أ</small></strong></div><div class="car-sale-deadline"><span>مهلة البحث المطلوبة</span><strong>'+esc(WakeelServiceDetails.duration(r))+'</strong></div></div><dl class="car-specs car-listing-specs">'+specs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
additionalDetails(r)+'<p class="car-payment-note">سعر '+asset+' يُسدّد خارج المنصة. عرضك هنا يخص أتعاب التسويق والبحث عن مشترٍ.</p>';
}
function panel(r,role){if(!["car-marketing","property-marketing"].includes(r?.type))return "";const c=r.type==='property-marketing'?r.property:r.car,o=D.offer(r.selected),assigned=role==="client"?r.owner===window.WakeelData.uid:role==="agent"&&o?.agent===window.WakeelData.uid,active=assigned&&r.status==="active"&&D.paymentForRequest(r.id)?.status==="paid";
const specs=[["نوع السيارة",c.make],["الموديل",c.model],["السنة",c.year],["المسافة",c.mileage+" كم"],["الوقود",c.fuel],["الحالة",c.condition],["السعر المطلوب",c.askingPrice+" د.أ"],["الموقع",A.cityName(r.city)+" — "+c.area],["المهلة المطلوبة",WakeelServiceDetails.duration(r)]];
let body='<section class="car-panel"><h3>سوّق سيارتك'+(label(r)?' · '+esc(label(r)):"")+'</h3><dl class="car-specs">'+specs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl><div class="car-gallery">'+c.photos.filter(p=>/^\/files\/\d+$/.test(p.data)).map((p,i)=>'<figure><img loading="lazy" src="'+esc(p.data)+'" alt="صورة السيارة '+(i+1)+'"><figcaption>صورة '+(i+1)+'</figcaption></figure>').join("")+'</div><p>قيمة السيارة تُتفق وتُسدّد خارج المنصة. أتعاب الوكيل ورسوم المنصة تخص خدمة التسويق فقط.</p>';
if(role==="client"&&r.type==="car-marketing")body=clientCarCard(r);
else if(role==="agent"||r.type==="property-marketing")body=agentCard(r);
else body+=additionalDetails(r);
if(o)body+='<p>محافظات العمل: '+esc(D.offerProvinceNames(o))+' · مدة البحث المقترحة: '+esc(o.days)+' أيام · أتعاب التسويق: '+esc(o.price)+' د.أ</p>';
if(assigned||role==="admin")body+=(r.buyers||[]).map(b=>'<article class="car-buyer wk-buyer"><strong>'+esc(b.name)+'</strong><dl><div><dt>مكان الإقامة</dt><dd>'+esc(b.area)+'</dd></div><div><dt>رقم الهاتف</dt><dd><bdi>'+esc(b.phone)+'</bdi></dd></div><div><dt>السعر</dt><dd>'+esc(b.price)+' د.أ</dd></div><div><dt>الحالة</dt><dd>'+esc(({pending:"بانتظار قرار العميل",declined:"لم يتم الاتفاق",sold:"تم البيع"})[b.status]||b.status)+'</dd></div></dl></article>').join("");
if(active&&role==="agent"&&r.saleStage==="searching")body+='<form id="carBuyerForm"><h3>تم العثور على مشترٍ</h3><label>اسم المشتري<input id="buyerName" required minlength="2" maxlength="90"></label><label>منطقة المشتري<input id="buyerArea" required minlength="2" maxlength="100"></label><label>رقم الهاتف<input id="buyerPhone" type="tel" dir="ltr" required placeholder="07XXXXXXXX"></label><label class="car-check"><input id="buyerPrice" type="checkbox" required> المشتري موافق على السعر المطلوب: '+esc(c.askingPrice)+' د.أ</label><button class="wf-button primary" type="submit">إرسال بيانات المشتري للعميل</button></form>';
if(active&&role==="client"&&r.saleStage==="buyer-found")body+='<div class="car-actions"><button type="button" class="wf-button primary" id="carSold">تأكيد البيع</button><button type="button" class="wf-button" id="carRetry">طلب البحث عن مشترٍ آخر</button></div>';
return body+'<p id="carError" role="status" class="car-error"></p></section>';}
function bind(r,role,render){if(!["car-marketing","property-marketing"].includes(r.type))return;const $=id=>document.getElementById(id),run=async(action,input={})=>{const result=await D.carAction(r.id,role,action,input);if(result.ok)render();else if($("carError"))$("carError").textContent=result.error;};
$("carBuyerForm")?.addEventListener("submit",e=>{e.preventDefault();run("found",{name:$("buyerName").value,area:$("buyerArea").value,phone:$("buyerPhone").value,confirmPrice:$("buyerPrice").checked});});
$("carRetry")?.addEventListener("click",()=>{WakeelFlow.open("البحث عن مشترٍ آخر",'<p>سيعود الطلب للبحث لدى نفس الوكيل دون دفع جديد، مع الاحتفاظ بسجل التواصل.</p><button class="wf-button primary" id="carConfirmRetry">تأكيد البحث مجددًا</button>');$("carConfirmRetry").addEventListener("click",()=>{WakeelFlow.close();run("retry");});});
$("carSold")?.addEventListener("click",()=>{WakeelFlow.open("تأكيد إتمام البيع",'<p>هل تم الاتفاق وإتمام البيع خارج المنصة؟ سيُغلق الطلب وتصبح أتعاب الوكيل بانتظار التسوية.</p><button class="wf-button primary" id="carConfirmSold">نعم، تم البيع</button>');$("carConfirmSold").addEventListener("click",()=>{WakeelFlow.close();run("sold",{confirm:true});});});}
window.WakeelCar={label,panel,bind};
})();
