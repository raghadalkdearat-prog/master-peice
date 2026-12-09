/* Wakeel asynchronous demo API contract. A2 is memory-only and opt-in: no pages load this script yet. */
(function(root){
'use strict';
const policy=root.WakeelDemoPolicy || (typeof require==='function'?require('./demo-policy.js'):null);
const seed=root.WakeelMockData;
const storage=root.WakeelDemoStorage || (typeof require==='function'?(()=>{try{return require('./demo-storage.js');}catch(_){return null;}})():null);
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const success=(data,meta=null)=>({success:true,data:clone(data===undefined?null:data),error:null,meta:meta===undefined?null:clone(meta)});
const failure=(code,message,fieldErrors=null)=>({success:false,data:null,error:{code,message,fieldErrors},meta:null});
const run=fn=>Promise.resolve().then(()=>{try{return fn();}catch(e){return failure('INTERNAL_ERROR','Demo operation failed.');}});
const identifiers=v=>String(v??'');
let serial=0;
const newid=prefix=>prefix+'-'+String(++serial).padStart(6,'0');
let state;
let current=null;
function persist(){ if(storage) storage.save({state,serial,current}); }
function initialize(restore=true){
  // TODO(BACKEND): replace the memory state with HTTP calls; A3 will own sessionStorage and legacy cleanup.
  if(!seed||!policy) throw Error('Load mock-data.js and demo-policy.js before api.js.');
  state={users:clone(seed.adminSeed.users||[]),transactions:clone(seed.adminSeed.requests||[]),offers:clone(seed.adminSeed.offers||[]),payments:clone(seed.adminSeed.payments||[]),reviews:clone(seed.adminSeed.reviews||[]),tickets:clone(seed.adminSeed.tickets||[]),notifications:clone(seed.adminSeed.notifications||[]),services:clone(seed.adminSeed.services||[]),audit:clone(seed.adminSeed.audit||[]),accounts:clone(seed.demoAccounts||[]),methods:[],messages:[],documents:[],sessions:[],serviceCatalogue:clone(seed.serviceCatalogue),clientSeed:clone(seed.clientSeed),agentSeed:clone(seed.agentSeed)};
  serial=0;
  current=null;
  if(storage && restore){
    // TODO(BACKEND): replace state hydration with GET calls to authenticated API endpoints.
    storage.cleanupLegacy();
    const restored=storage.load({state,serial,current});
    if(restored && restored.state && typeof restored.state==='object'){state=restored.state;serial=Number(restored.serial)||0;current=restored.current||null;}
  }
}
if(seed&&policy) initialize();
function available(){return state?null:failure('NOT_INITIALIZED','Seed data or demo policy not loaded.');}
function list(entity,filter){return run(()=>{if(available())return available();const arr=state[entity];if(!Array.isArray(arr))return failure('INVALID_ENTITY','Unknown entity.');let out=arr;if(filter && typeof filter==='object')out=out.filter(x=>Object.entries(filter).every(([k,v])=>identifiers(x[k])===identifiers(v)));return success(out,{count:out.length});});}
function one(entity,id){return run(()=>{if(available())return available();const row=state[entity]?.find(x=>identifiers(x.id)===identifiers(id));return row?success(row):failure('NOT_FOUND','Record not found.');});}
function write(entity,input,permission,role){return run(()=>{if(available())return available();const access=policy.access(role,permission);if(!access.allowed)return failure(access.code,access.message);if(!input||typeof input!=='object'||Array.isArray(input))return failure('VALIDATION_ERROR','Expected an object.',{body:['Required object.']});const record={...clone(input),id:identifiers(input.id||newid(entity.toUpperCase()))};if(state[entity].some(x=>identifiers(x.id)===record.id))return failure('CONFLICT','Duplicate identifier.');state[entity].push(record);persist();return success(record);});}
function update(entity,id,patch,permission,role){return run(()=>{if(available())return available();const access=policy.access(role,permission);if(!access.allowed)return failure(access.code,access.message);const row=state[entity].find(x=>identifiers(x.id)===identifiers(id));if(!row)return failure('NOT_FOUND','Record not found.');if(!patch||typeof patch!=='object'||Array.isArray(patch)||Object.hasOwn(patch,'id'))return failure('VALIDATION_ERROR','Invalid patch.');Object.assign(row,clone(patch));persist();return success(row);});}
function remove(entity,id,permission,role){return run(()=>{if(available())return available();const access=policy.access(role,permission);if(!access.allowed)return failure(access.code,access.message);const i=state[entity].findIndex(x=>identifiers(x.id)===identifiers(id));if(i<0)return failure('NOT_FOUND','Record not found.');const removed=state[entity].splice(i,1)[0];persist();return success(removed);});}
function updateStatus(entity,id,next,role,permission){return run(()=>{if(available())return available();const access=policy.access(role,permission);if(!access.allowed)return failure(access.code,access.message);const row=state[entity].find(x=>identifiers(x.id)===identifiers(id));if(!row)return failure('NOT_FOUND','Record not found.');const allowed=policy.transition(({transactions:'transaction',offers:'offer',payments:'payment',tickets:'ticket'})[entity],row.status,next,role);if(!allowed.allowed)return failure(allowed.code,allowed.message);row.status=next;persist();return success(row);});}
/* A3-3E isolated demo checkout. This adapter is NOT a payment provider.
   Check the entire transition before writing state, and persist once. */
function acceptDemoOffer(requestId,offerId,role='client'){
 return run(()=>{
  if(available())return available();
  if(!policy.access(role,'offers:accept').allowed||!policy.access(role,'payments:write').allowed)return failure('FORBIDDEN','Not permitted.');
  const r=state.transactions.find(x=>identifiers(x.id)===identifiers(requestId));
  const o=state.offers.find(x=>identifiers(x.id)===identifiers(offerId));
  if(!r||!o||identifiers(o.request)!==identifiers(requestId))return failure('NOT_FOUND','Request or offer was not found.');
  if(r.previewOnly!==true||r.owner!=='client-1'||r.type!=='transaction')return failure('FORBIDDEN','Only the new isolated demo transactions support this flow.');
  if(r.status!=='published'||o.status!=='pending'||r.selected||state.payments.some(p=>identifiers(p.request)===identifiers(requestId)))return failure('CONFLICT','This request already has a decision or invoice.');
  if(!policy.transition('transaction','published','awaiting-payment',role).allowed||!policy.transition('offer','pending','accepted',role).allowed)return failure('INVALID_TRANSITION','The requested transition is invalid.');
  const price=Number(o.price);
  if(!Number.isFinite(price)||price<=0||price>100000)return failure('VALIDATION_ERROR','Invalid offer price.');
  const payment={id:newid('DEMO-PAY'),request:r.id,offer:o.id,agent:o.agent,
    agentAmount:price,serviceFee:1,amount:Math.round((price+1)*100)/100,
    status:'pending',demoOnly:true};
  r.selected=o.id;r.status='awaiting-payment';o.status='accepted';
  for(const other of state.offers)if(other!==o&&identifiers(other.request)===identifiers(r.id)&&other.status==='pending')other.status='rejected';
  state.payments.push(payment);persist();
  return success({transaction:r,offer:o,payment});
 });
}
function confirmDemoPayment(requestId,paymentId,role='client'){
 return run(()=>{
  if(available())return available();
  if(!policy.access(role,'payments:write').allowed)return failure('FORBIDDEN','Not permitted.');
  const r=state.transactions.find(x=>identifiers(x.id)===identifiers(requestId));
  const p=state.payments.find(x=>identifiers(x.id)===identifiers(paymentId));
  if(!r||!p||!r.previewOnly||r.owner!=='client-1'||p.demoOnly!==true||identifiers(p.request)!==identifiers(r.id))return failure('NOT_FOUND','No matching demo invoice.');
  if(r.status!=='awaiting-payment'||p.status!=='pending'||identifiers(p.offer)!==identifiers(r.selected))return failure('CONFLICT','This mock invoice is not pending or has already been confirmed.');
  if(!policy.transition('transaction','awaiting-payment','active',role).allowed)return failure('INVALID_TRANSITION','Invalid request transition.');
  if(!policy.transition('payment','pending','processing',role).allowed||!policy.transition('payment','processing','paid',role).allowed)return failure('INVALID_TRANSITION','Invalid payment transition.');
  p.status='paid';p.simulated=true;p.paidAt=new Date().toISOString();r.status='active';
  persist();return success({transaction:r,payment:p});
 });
}
function completeDemoTransaction(requestId,role='agent'){
 return run(()=>{
  if(available())return available();
  if(!policy.access(role,'transactions:progress').allowed)return failure('FORBIDDEN','Not permitted.');
  const r=state.transactions.find(x=>identifiers(x.id)===identifiers(requestId));
  if(!r||r.previewOnly!==true||r.owner!=='client-1'||r.type!=='transaction')return failure('NOT_FOUND','Demo transaction not found.');
  const o=state.offers.find(x=>identifiers(x.id)===identifiers(r.selected));
  const p=state.payments.find(x=>identifiers(x.request)===identifiers(r.id)&&x.demoOnly===true&&x.status==='paid');
  if(r.status!=='active'||!o||o.agent!=='agent-1'||!p)return failure('CONFLICT','Only an active paid demo transaction can be completed.');
  if(!policy.transition('transaction','active','completed',role).allowed)return failure('INVALID_TRANSITION','Invalid transition.');
  r.status='completed';persist();return success(r);
 });
}
const api={
  contractVersion:'a3.3e',
  demoCheckout:{acceptOfferAndInvoice:acceptDemoOffer,confirmSimulatedPayment:confirmDemoPayment,completeTransaction:completeDemoTransaction},
  demoStorageStatus:()=>run(()=>success(storage?storage.status():{mode:'memory',persistentForTab:false,cleanupComplete:false})),
  transactions:{list:(filter)=>list('transactions',filter),getById:id=>one('transactions',id),create:(data,role='client')=>write('transactions',data,'transactions:create',role),createProperty:(data,role='client')=>write('transactions',{...data,type:'property-marketing'},'transactions:create',role),createCar:(data,role='client')=>write('transactions',{...data,type:'car-marketing'},'transactions:create',role),createDaleel:(data,role='client')=>write('transactions',{...data,type:'daleel'},'transactions:create',role),update:(id,data,role='client')=>update('transactions',id,data,'transactions:update',role),delete:(id,role='client')=>remove('transactions',id,'transactions:delete',role),updateProgress:(id,status,role='agent')=>updateStatus('transactions',id,status,role,'transactions:progress'),addDocuments:(id,files,role='client')=>run(()=>{if(available())return available();if(!policy.access(role,'documents:write').allowed)return failure('FORBIDDEN','Forbidden.');if(!state.transactions.some(x=>identifiers(x.id)===identifiers(id)))return failure('NOT_FOUND','Record not found.');if(!Array.isArray(files))return failure('VALIDATION_ERROR','Expected file descriptors.');const docs=files.map(f=>({...clone(f),id:newid('DOC'),transactionId:identifiers(id)}));state.documents.push(...docs);persist();return success(docs);}),performCarAction:(id,action,data,role='client')=>run(()=>failure('NOT_IMPLEMENTED','Car action remains in compatibility layer until A3.'))},
  offers:{list:(filter)=>list('offers',filter),listByTransaction:id=>list('offers',{request:id}),getById:id=>one('offers',id),getCurrentAgentOffer:(id,agentId)=>run(()=>{if(available())return available();const r=state.offers.find(o=>identifiers(o.request)===identifiers(id)&&identifiers(o.agent)===identifiers(agentId));return r?success(r):failure('NOT_FOUND','Offer not found.');}),create:(id,data,role='agent')=>write('offers',{...data,request:identifiers(id),status:'pending'},'offers:create',role),withdraw:(id,role='agent')=>updateStatus('offers',id,'withdrawn',role,'offers:withdraw'),accept:(id,role='client')=>updateStatus('offers',id,'accepted',role,'offers:accept'),getSelectedAgent:id=>run(()=>{const offer=state?.offers.find(o=>identifiers(o.request)===identifiers(id)&&o.status==='accepted');return success(offer?.agent||null);})},
  payments:{list:(filter)=>list('payments',filter),getById:id=>one('payments',id),listByTransaction:id=>list('payments',{request:id}),begin:(data,role='client')=>write('payments',{...data,status:'pending'},'payments:write',role),confirm:(id,result,role='client')=>updateStatus('payments',id,result==='paid'?'paid':'failed',role,'payments:write'),addMethod:(data,role='client')=>write('methods',data,'payments:write',role),setDefaultMethod:(id,role='client')=>update('methods',id,{isDefault:true},'payments:write',role),removeMethod:(id,role='client')=>remove('methods',id,'payments:write',role),getMethodSummary:id=>one('methods',id),getPlatformRevenue:()=>run(()=>success(state?.payments.filter(p=>p.status==='paid').reduce((sum,p)=>sum+Number(p.serviceFee||0),0)||0))},
  users:{list:(filter)=>list('users',filter),getById:id=>one('users',id),updateProfile:(id,data,role='client')=>update('users',id,data,'users:self',role),updatePreferences:(id,data,role='client')=>run(()=>success({id:identifiers(id),preferences:clone(data)})),getDisplayName:id=>run(()=>success(state?.users.find(u=>identifiers(u.id)===identifiers(id))?.fullName||null))},
  auth:{login:(email,password)=>run(()=>{if(available())return available();const user=state.accounts.find(a=>a.email===email&&a.password===password);if(!user)return failure('UNAUTHORIZED','Invalid credentials.');current={id:identifiers(user.id),role:user.role,email:user.email};persist();return success(current);}),logout:()=>run(()=>{current=null;persist();return success(null);}),getCurrentUser:()=>run(()=>success(current)),getPermissions:()=>run(()=>success(current?policy.grants[current.role]||[]:[])),changePassword:()=>run(()=>failure('NOT_IMPLEMENTED','Password changes require A3 compatibility and authentication adapter.'))},
  reviews:{list:(filter)=>list('reviews',filter),create:(data,role='client')=>write('reviews',data,'reviews:write',role),getAgentSummary:agentId=>run(()=>{const rows=(state?.reviews||[]).filter(r=>identifiers(r.agent)===identifiers(agentId));return success({count:rows.length,average:rows.length?rows.reduce((sum,r)=>sum+Number(r.rating||0),0)/rows.length:null});})},
  support:{list:(filter)=>list('tickets',filter),getById:id=>one('tickets',id),createTicket:(data,role='client')=>write('tickets',data,'support:write',role),reply:(id,message,role='client')=>run(()=>{if(available())return available();if(!policy.access(role,'support:write').allowed)return failure('FORBIDDEN','Forbidden.');const t=state.tickets.find(x=>identifiers(x.id)===identifiers(id));if(!t)return failure('NOT_FOUND','Ticket not found.');const msg={id:newid('MSG'),text:String(message||''),role};t.messages=(t.messages||[]).concat(msg);persist();return success(msg);}),closeTicket:(id,role='client')=>updateStatus('tickets',id,'closed',role,'support:write'),performAction:(id,action,data,role='admin')=>run(()=>failure('NOT_IMPLEMENTED','Support moderation remains in existing implementation until A3.'))},
  notifications:{list:(filter)=>list('notifications',filter),getById:id=>one('notifications',id),update:(id,data,role='client')=>update('notifications',id,data,'notifications:write',role)},
  services:{list:(filter)=>list('services',filter),getById:id=>one('services',id),getTypes:()=>run(()=>success(state?.serviceCatalogue||null)),getType:id=>run(()=>success(state?.serviceCatalogue?.services?.[id]||null)),getName:id=>run(()=>success(state?.services.find(x=>identifiers(x.id)===identifiers(id))?.name||null)),create:(data,role='admin')=>write('services',data,'services:moderate',role),update:(id,data,role='admin')=>update('services',id,data,'services:moderate',role)},
  audit:{list:(filter)=>list('audit',filter),recordSessionEvent:(data,role='admin')=>write('audit',data,'audit:write',role)},
  messages:{list:(filter)=>list('messages',filter),create:(data,role='client')=>write('messages',data,'messages:write',role)},
  // TODO(BACKEND): GET /api/health; demo-only reset is replaced by test-fixture setup, not a production API.
  resetDemo:()=>run(()=>{if(!seed||!policy)return failure('NOT_INITIALIZED','Dependencies missing.');initialize(false);current=null;if(storage)storage.reset({state,serial,current});return success({reset:true});})
};
// TODO(BACKEND): replace CRUD helpers above with GET/POST/PATCH/DELETE requests in matching ASP.NET Core API Controllers;
// TODO(BACKEND): use authenticated identity, ModelState validation, domain services and ProblemDetails mapping;
// TODO(BACKEND): never send password strings or payment card data to the browser in production.
root.WakeelAPI=api;
if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
