using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

namespace Wakeel.Controllers;

[Authorize(Roles="Admin"),AutoValidateAntiforgeryToken,Route("workflow/admin")]
public partial class AdminWorkspaceController(ApplicationDbContext db,UserManager<ApplicationUser> users,
    Wakeel.Services.Payments.PayPalGateway paypal,Wakeel.Services.Payments.PayPalOptions paypalOptions) : Controller
{
    public sealed class Command{
        public DateTimeOffset? Appointment { get; set; }
        public string? TransferMethod { get; set; }
        public DateOnly? TransferDate { get; set; }
        public string? TransferReference { get; set; }
        public string? Id{get;set;} public string? Reason{get;set;} public string? Name{get;set;} public string? Email{get;set;}
        public string? Phone{get;set;} public string? City{get;set;} public string? Status{get;set;} public string? Visibility{get;set;}
        public string? Text{get;set;} public string? Priority{get;set;} public string? Recipient{get;set;} public string? Title{get;set;}
        public string? Body{get;set;} public string? Request{get;set;} public short Order{get;set;} public bool Hold{get;set;}
    }
    IActionResult Fail(string error)=>BadRequest(new{ok=false,error});
    [HttpPost("{actionName}")]
    public async Task<IActionResult> Apply(string actionName,[FromBody] Command? p){
        var requestedStatus=p?.Status;
        var result=await ApplyCommand(actionName,p);
        if(result is not RefundPrepared)return result;
        if(p!=null)p.Status=requestedStatus;
        db.ChangeTracker.Clear();
        return await ApplyCommand(actionName,p);
    }

    private async Task<IActionResult> ApplyCommand(string actionName,Command? p){
        if(p==null || !ModelState.IsValid || p.Reason?.Length>500)return Fail("تحقق من بيانات الإجراء.");
        var uid=User.FindFirstValue(ClaimTypes.NameIdentifier)!;var now=DateTime.UtcNow;
        long.TryParse(p.Id,out var id);var target=p.Id??uid;var entity=actionName.Split('.')[0];
        object? before=null,after=null;
        await using var tx=await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        switch(actionName){
            case "agent.approve":case "user.suspend":case "user.edit":case "admin.profile":{
                var user=await users.FindByIdAsync(actionName=="admin.profile"?uid:p.Id??"");
                if(user==null || (actionName!="admin.profile" && user.AccountType=="Admin"))return Forbid();
                before=new {name=user.FullName,email=user.Email,phone=user.PhoneNumber,city=user.ProvinceId,user.AccountStatus,user.AgentApprovalStatus};
                if(actionName=="agent.approve"){if(user.AccountType!="Agent" || user.AgentApprovalStatus!="Pending")return Fail("الوكيل غير متاح للاعتماد.");user.AgentApprovalStatus="Approved";}
                else if(actionName=="user.suspend"){if(p.Status is not ("active" or "suspended"))return Fail("حالة غير صالحة.");if(user.AccountType=="Agent" && user.AccountStatus=="Active" && p.Status=="suspended")await SuspendAgentPayments(user.Id,now);user.AccountStatus=p.Status=="active"?"Active":"Suspended";user.SecurityStamp=Guid.NewGuid().ToString();}
                else{
                    if(p.Name?.Trim().Length is not (>=2 and <=90) || p.Email==null || !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(p.Email) || !System.Text.RegularExpressions.Regex.IsMatch(p.Phone??"","^07[789][0-9]{7}$"))return Fail("تحقق من بيانات الحساب.");
                    user.FullName=p.Name.Trim();user.PhoneNumber=p.Phone;
                    if(p.Email!=user.Email){user.Email=p.Email.Trim();user.UserName=user.Email;user.EmailConfirmed=false;}
                    if(!string.IsNullOrEmpty(p.City)){var province=await db.Provinces.FirstOrDefaultAsync(c=>c.Name==p.City || c.Id==p.City);if(province==null)return Fail("محافظة غير صحيحة.");user.ProvinceId=province.Id;}
                }
                after=new {name=user.FullName,email=user.Email,phone=user.PhoneNumber,city=user.ProvinceId,user.AccountStatus,user.AgentApprovalStatus};
                user.UpdatedAt=now;if(!(await users.UpdateAsync(user)).Succeeded)return Fail("تعذر حفظ الحساب. تحقق من البريد.");break;}
            case "service.save":{
                if(p.Name?.Trim().Length is not (>=3 and <=80) || p.Order is <1 or >999 || p.Status is not ("active" or "disabled"))return Fail("تحقق من بيانات فئة الخدمة.");
                var name=p.Name.Trim();if(await db.ServiceCategories.AnyAsync(s=>s.Name==name && s.Id!=id))return Fail("الاسم مستخدم.");
                var category=id==0?new ServiceCategory():await db.ServiceCategories.FindAsync((int)id);
                if(category==null)return Fail("الفئة غير موجودة.");
                if(id!=0)before=new {name=category.Name,order=category.SortOrder,status=category.Status};
                if(id==0)db.Add(category);
                category.Name=name;category.SortOrder=p.Order;category.Status=p.Status=="active"?"Active":"Disabled";category.UpdatedAt=now;
                after=new {name=category.Name,order=category.SortOrder,status=category.Status};
                await db.SaveChangesAsync();target=category.Id.ToString();break;}
            case "ticket.update":case "ticket.reply":{
                var t=await db.SupportTickets.FindAsync(id);if(t==null)return Fail("التذكرة غير موجودة.");
                before=new {t.Status,t.Priority};
                if(actionName=="ticket.reply"){
                    if(t.Status=="Closed" || p.Text?.Trim().Length is not (>=2 and <=2000))return Fail("تحقق من الرد وحالة التذكرة.");
                    db.Add(new Message{SupportTicketId=id,SenderUserId=uid,Kind="Message",Body=p.Text.Trim()});
                }else{
                    var status=p.Status switch {"in-progress"=>"InProgress","open"=>"Open","resolved"=>"Resolved","closed"=>"Closed",_=>null};
                    if(status==null || p.Priority is not ("normal" or "high"))return Fail("الحالة أو الأولوية غير صحيحة.");
                    t.Status=status;t.Priority=p.Priority=="normal"?"Normal":"High";
                }
                after=new {t.Status,t.Priority};
                t.UpdatedAt=now;db.Add(new Notification{CreatedByUserId=uid,RecipientUserId=t.OwnerUserId,SupportTicketId=id,Type="Support",Title="تحديث تذكرة الدعم",Body=t.Subject});break;}
            case "notification.read":
                await db.Notifications.Where(n=>n.RecipientUserId==uid && n.ReadAt==null && (id==0 || n.Id==id)).ExecuteUpdateAsync(s=>s.SetProperty(n=>n.ReadAt,now));break;
            case "notification.create":{
                if(p.Title?.Trim().Length is not (>=3 and <=100) || p.Body?.Trim().Length is not (>=10 and <=500) || !await db.Users.AnyAsync(u=>u.Id==p.Recipient))return Fail("تحقق من المستلم والعنوان والنص.");
                var n=new Notification{RecipientUserId=p.Recipient!,CreatedByUserId=uid,Type="Admin",Title=p.Title.Trim(),Body=p.Body.Trim()};
                if(!string.IsNullOrEmpty(p.Request)){if(!long.TryParse(p.Request,out var key)||!await db.Requests.AnyAsync(r=>r.Id==key))return Fail("الطلب غير موجود.");n.RequestId=key;}
                db.Add(n);await db.SaveChangesAsync();target=n.Id.ToString();break;}
            case "request.daleel-decision":{
                var reason=p.Reason?.Trim();
                if(reason?.Length is not (>=5 and <=500) || p.Status is not ("reschedule" or "refund"))
                    return Fail("اختر القرار واكتب سببه.");
                var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync(r=>r.ServiceType=="Daleel" &&
                    r.Status=="Active" && r.DeletedAt==null && r.Visibility=="Visible");
                if(r==null || await CancellationWorkflow.Pending(db,id)!=null)return Fail("الجلسة غير متاحة للمعالجة.");
                var payment=await db.Payments.Include(x=>x.Offer).SingleOrDefaultAsync(x=>x.RequestId==id &&
                    x.Status=="Paid" && x.EntitlementStatus=="Held" && x.Offer.Status=="Accepted");
                if(payment==null || DaleelWorkflow.State(r,payment.Offer.SessionAt,now) is not ("no-show" or "interrupted"))
                    return Fail("الجلسة غير متاحة لإعادة الجدولة أو الاسترداد.");
                if(p.Status=="reschedule"){
                    if(await PayPalRefundIntent(payment.Id)!=null)return Fail("استرداد PayPal قيد التأكيد.");
                    if(p.Appointment is not DateTimeOffset appointment || appointment.UtcDateTime<=now)
                        return Fail("اختر موعداً مستقبلياً.");
                    DaleelWorkflow.Reschedule(db,r,payment.Offer,appointment.UtcDateTime,uid,reason,now);
                    await DaleelWorkflow.Notify(db,r,"ثبتت الإدارة موعداً بديلاً لجلسة دليلك");
                }else{
                    p.Status="cancel";
                    var response=await ResolvePayment("payment.refund",payment.Id,p,uid,now,tx,disputeDecision:true,flow:"daleel");
                    if(response!=null)return response;
                    reason=p.Reason!.Trim();
                    DaleelWorkflow.Record(db,r,"refunded",uid,reason,new(r.MeetingRoomId,payment.Offer.SessionAt));
                }
                break;}
            case "request.cancellation-decision":{
                var reason=p.Reason?.Trim();
                if(reason?.Length is not (>=5 and <=500) || p.Status is not ("approve" or "reject"))
                    return Fail("اختر قرار الإلغاء واكتب سببه.");
                var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync(r=>r.Status=="Active" &&
                    r.DeletedAt==null && r.DeliveredAt==null && r.DeliveryObjection==null);
                if(r==null || await CancellationWorkflow.Pending(db,id) is not AuditLog pending)
                    return Fail("لا يوجد طلب إلغاء مفتوح.");
                var payment=await db.Payments.SingleOrDefaultAsync(x=>x.RequestId==id && x.Status=="Paid" &&
                    x.Offer.Status=="Accepted" && x.EntitlementStatus=="Held");
                if(payment==null)return Fail("لا توجد دفعة مدفوعة ومستحق محجوز.");
                var approved=p.Status=="approve";
                if(approved){
                    p.Status="cancel";
                    var response=await ResolvePayment("payment.refund",payment.Id,p,uid,now,tx,cancellationDecision:true);
                    if(response!=null)return response;
                    reason=p.Reason!.Trim();
                }else{
                    if(await PayPalRefundIntent(payment.Id)!=null)return Fail("استرداد PayPal قيد التأكيد.");
                    await DeliveryWorkflow.NotifyParties(db,r,"رفضت الإدارة طلب الإلغاء وتستمر المعاملة",reason);
                }
                r.UpdatedAt=now;
                db.AuditLogs.Add(new AuditLog{ActorUserId=uid,Action=CancellationWorkflow.Decided,EntityName="request",
                    RecordId=id.ToString(),Reason=reason,
                    BeforeJson=System.Text.Json.JsonSerializer.Serialize(new {requestReason=pending.Reason}),
                    AfterJson=System.Text.Json.JsonSerializer.Serialize(new {approved})});
                break;}
            case "request.delivery-decision":{
                var reason=p.Reason?.Trim();
                if(reason?.Length is not (>=5 and <=500) || p.Status is not ("accept" or "rework" or "refund"))
                    return Fail("اختر القرار واكتب سببه.");
                var r=await DeliveryWorkflow.Eligible(db,id).SingleOrDefaultAsync(r=>r.Status=="Active" && r.DeliveryObjection!=null);
                if(r==null || !DeliveryWorkflow.Delivered(r))return Fail("لا يوجد اعتراض مفتوح على هذا التسليم.");
                var objection=r.DeliveryObjection;
                var payment=await db.Payments.SingleAsync(x=>x.RequestId==id && x.Status=="Paid" && x.Offer.Status=="Accepted");
                if(payment.EntitlementStatus!="Held")return Fail("مستحق هذه المعاملة غير محجوز.");
                if(p.Status!="refund" && await PayPalRefundIntent(payment.Id)!=null)
                    return Fail("استرداد PayPal قيد التأكيد.");
                var title=p.Status switch {
                    "accept"=>"اعتمدت الإدارة التسليم",
                    "rework"=>"أعادت الإدارة المعاملة للوكيل لمعالجة النقص",
                    _=>"قررت الإدارة استرداد كامل الدفعة وإلغاء المعاملة"
                };
                if(p.Status=="accept")await DeliveryWorkflow.Complete(db,r,title,reason);
                else if(p.Status=="rework"){
                    r.ExecutionStage=2;r.DeliveredAt=null;r.DeliveryNote=null;r.DeliveryProofId=null;
                    await DeliveryWorkflow.NotifyParties(db,r,title,reason);
                }else{
                    p.Status="cancel";
                    var response=await ResolvePayment("payment.refund",payment.Id,p,uid,now,tx,disputeDecision:true);
                    if(response!=null)return response;
                    reason=p.Reason!.Trim();
                }
                r.DeliveryObjection=null;r.UpdatedAt=now;
                db.AuditLogs.Add(new AuditLog{ActorUserId=uid,Action="delivery.decision",EntityName="request",
                    RecordId=id.ToString(),Reason=reason,
                    BeforeJson=System.Text.Json.JsonSerializer.Serialize(new {objection}),
                    AfterJson=System.Text.Json.JsonSerializer.Serialize(new {title})});
                break;}
            case "request.visibility":case "request.note":case "request.status":{
                var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync();if(r==null || r.DeletedAt.HasValue)return Fail("الطلب غير متاح.");
                before=new {r.Status,r.Visibility};
                if(actionName=="request.visibility"){
                    if(p.Visibility is not ("hidden" or "visible"))return Fail("القيمة غير صحيحة.");r.Visibility=p.Visibility=="hidden"?"Hidden":"Visible";
                }else if(actionName=="request.note"){
                    if(p.Text?.Trim().Length is not (>=1 and <=2000))return Fail("أدخل نص الملاحظة.");db.Add(new Message{RequestId=id,SenderUserId=uid,Kind="AdminNote",Body=p.Text.Trim()});
                }else{
                    if(await CancellationWorkflow.Pending(db,id)!=null)return Fail("راجع طلب الإلغاء من إجراءاته المخصصة.");
                    if(r.DeliveryObjection!=null && p.Status!="resume")return Fail("عالج اعتراض التسليم من إجراءاته المخصصة.");
                    if(p.Status=="resume" && await db.Payments.AnyAsync(x=>x.RequestId==id && x.Status=="Paid" && db.AuditLogs.Any(l=>l.Action=="payment.review" && l.RecordId==x.Id.ToString())))return Fail("تحتاج الدفعة إلى قرار مالي قبل استئناف الطلب.");
                    if(p.Status=="resume" && r.Status=="Suspended" && r.PreviousStatus!=null){r.Status=r.PreviousStatus;r.PreviousStatus=null;await DeliveryWorkflow.NotifyParties(db,r,"استؤنفت المعاملة");}
                    else if(p.Status=="suspended" && r.Status is ("Active" or "Published" or "AwaitingPayment")){r.PreviousStatus=r.Status;r.Status="Suspended";await DeliveryWorkflow.NotifyParties(db,r,"عُلقت المعاملة");}
                    else if(p.Status=="completed" && r.Status=="Active" && r.ServiceType=="Transaction" && await db.Payments.AnyAsync(x=>x.RequestId==id && x.Status=="Paid")){if(!DeliveryWorkflow.Delivered(r))return Fail("يتطلب الإكمال تسجيل تسليم المعاملة.");await DeliveryWorkflow.Complete(db,r,"اكتملت المعاملة بقرار الإدارة");}
                    else if(p.Status=="cancelled" && r.Status is ("Published" or "AwaitingPayment") && !await db.Payments.AnyAsync(x=>x.RequestId==id && (x.Status=="Paid" || x.Status=="Processing"))){
                        await DeliveryWorkflow.NotifyParties(db,r,"أُلغيت المعاملة");r.Status="Cancelled";await db.Payments.Where(x=>x.RequestId==id && x.Status=="Pending").ExecuteUpdateAsync(u=>u.SetProperty(p=>p.Status,"Cancelled").SetProperty(p=>p.EntitlementStatus,"Cancelled"));
                        await db.Offers.Where(x=>x.RequestId==id && (x.Status=="Pending" || x.Status=="Accepted")).ExecuteUpdateAsync(u=>u.SetProperty(o=>o.Status,"Cancelled"));
                    }else return Fail("الانتقال غير متاح لحالة الطلب الحالية.");
                }
                after=new {r.Status,r.Visibility};
                r.UpdatedAt=now;break;}
            case "offer.block":{
                var o=await db.Offers.FindAsync(id);if(o?.Status!="Pending")return Fail("العرض غير متاح للإيقاف.");before=new {o.Status};o.Status="Blocked";after=new {o.Status};o.UpdatedAt=now;break;}
            case "payment.hold":{
                var payment=await db.Payments.FindAsync(id);if(payment?.Status!="Paid" || payment.EntitlementStatus=="Settled")return Fail("المستحق غير متاح.");before=new {hold=payment.SettlementHold};payment.SettlementHold=p.Hold;after=new {hold=payment.SettlementHold};payment.UpdatedAt=now;break;}
            case "payment.settle":case "payment.refund":{
                var response=await ResolvePayment(actionName,id,p,uid,now,tx);
                if(response!=null)return response;
                break;}
            default:return Fail("الإجراء غير متاح.");
        }
        if(actionName is not ("request.cancellation-decision" or "request.delivery-decision"))
            db.Add(new AuditLog{ActorUserId=uid,Action=actionName,EntityName=entity,RecordId=target,Reason=string.IsNullOrWhiteSpace(p.Reason)?actionName:p.Reason.Trim(),
                BeforeJson=before==null?null:System.Text.Json.JsonSerializer.Serialize(before),
                AfterJson=after==null?null:System.Text.Json.JsonSerializer.Serialize(after)});
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }
}
