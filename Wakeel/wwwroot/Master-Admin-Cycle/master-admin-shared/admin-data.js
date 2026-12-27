(() => {"use strict";const D=WakeelData;
const permissions={
"dashboard.view":"عرض لوحة التحكم","users.view":"عرض المستخدمين","users.edit":"تعديل بيانات المستخدم","users.suspend":"تعليق المستخدم وإعادة تفعيله",
"requests.view":"عرض المعاملات","requests.moderate":"إدارة ظهور الطلبات","requests.status":"معالجة حالة المعاملة","offers.moderate":"مراجعة العروض المخالفة",
"payments.view":"عرض المدفوعات","payments.manage":"معالجة المدفوعات والمستحقات","support.view":"عرض تذاكر الدعم","support.manage":"معالجة تذاكر الدعم",
"notifications.view":"عرض الإشعارات","notifications.create":"إنشاء إشعار",
"services.view":"عرض فئات الخدمات","services.manage":"إدارة فئات الخدمات","settings.view":"عرض الإعدادات","settings.edit":"تحديث الملف والتفضيلات","audit.view":"عرض سجل الإجراءات"
};

function view(){const s=D.state;const admins=s.people.filter(u=>u.type==="admin").map(u=>({...u,role:"root",preferences:s.preferences.admin||{}}));
return {users:s.people.filter(u=>u.type!=="admin"),admins,roles:[{id:"root",name:"مدير المنصة",permissions:Object.keys(permissions)}],session:{actor:s.uid},
services:s.categories,requests:s.requests.filter(r=>r.status!=="draft").map(r=>({...r,client:r.owner,city:WakeelAccount.cityName(r.city),status:r.status==="published"?"open":r.status,service:r.ministryId||r.type,notes:r.adminNotes})),
offers:s.offers,payments:s.payments.map(p=>({...p,adjustments:p.refundedAt?[{amount:p.amount,date:p.refundedAt,reason:p.refundReason}]:[],status:p.status==="paid"?(p.entitlement==="settled"?"completed":"held"):p.status})),
tickets:s.supportTickets.map(t=>({...t,user:t.owner,replies:t.messages,shared:true})),notifications:s.notifications,reviews:s.reviews,audit:s.activity};}
window.AdminData={get state(){return view();},get actor(){return view().admins.find(u=>u.id===D.uid);},get storageAvailable(){return true;},get auditEntries(){return D.state.activity.map(a=>({...a,actorName:D.person(a.actor).fullName,before:a.beforeJson,after:a.afterJson}));},permissions,
can:key=>D.state.role==="admin"&&Object.hasOwn(permissions,key),get:(key,id)=>view()[key]?.find(r=>r.id===id),
userName:id=>D.person(id).fullName,serviceName:id=>D.state.categories.find(c=>c.id===id)?.name||WakeelCatalogue.get("ministries",id)?.name||id,selectedAgent:r=>D.offer(r.selected)?.agent,
execute:(action,input)=>D.change("admin/"+action,input)};
})();
