using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;
using Wakeel.Services.Payments;

namespace Wakeel.Controllers;

public partial class AdminWorkspaceController
{
    private async Task<IActionResult?> ResolvePayment(string action,long id,Command command,string actor,DateTime now)
    {
        var p=await db.Payments.FromSqlInterpolated($"SELECT * FROM dbo.Payments WITH (UPDLOCK,ROWLOCK) WHERE Id={id}")
            .Include(x=>x.Request).Include(x=>x.Offer).SingleOrDefaultAsync();
        if(p==null)return Fail("الدفعة غير موجودة.");
        if(!await db.PaymentAttempts.AnyAsync(a=>a.PaymentId==id && a.Status=="Paid" && a.ProviderName=="Simulated"))
            return Fail("هذه المعالجة للدفعات التجريبية فقط.");
        var settle=action=="payment.settle";
        if(settle && p.EntitlementStatus=="Settled" || !settle && p.Status=="Refunded")return Json(new{ok=true});
        if(p.Status!="Paid" || p.EntitlementStatus!="Held")return Fail("يلزم وجود دفعة مدفوعة ومستحق محجوز.");
        if(settle){
            if(await db.AuditLogs.AnyAsync(l=>l.Action=="payment.review" && l.RecordId==id.ToString()))return Fail("هذه الدفعة تحتاج قرار استرداد.");
            if(p.Request.Status!="Completed" || p.SettlementHold)return Fail("يتطلب الصرف طلباً مكتملاً دون تعليق على المستحق.");
            p.SettledAt=now;p.SettledByUserId=actor;p.EntitlementStatus="Settled";
            var reference=$"SIM-PAYOUT-{id}";
            db.AuditLogs.Add(new AuditLog{ActorUserId=actor,Action="payment.payout.reference",EntityName="Payment",RecordId=id.ToString(),Reason=reference});
            PaymentReview.Notify(db,p,p.Offer.AgentUserId,"تسوية مستحق تجريبية · "+reference);
        }else{
            if(string.IsNullOrWhiteSpace(command.Reason))return Fail("أدخل سبب قرار الاسترداد.");
            if(command.Status is not (null or "cancel" or "republish"))return Fail("قرار الطلب غير صالح.");
            var publish=command.Status=="republish";
            p.Status="Refunded";p.EntitlementStatus="Cancelled";p.SettlementHold=false;p.RefundReason=command.Reason.Trim();p.RefundedAt=now;p.RefundedByUserId=actor;
            if(!publish && p.Request.Status!="Cancelled")await Wakeel.Data.DeliveryWorkflow.NotifyParties(db,p.Request,"أُلغيت المعاملة");
            p.Offer.Status="Cancelled";p.Offer.UpdatedAt=now;
            var r=p.Request;r.PreviousStatus=null;r.UpdatedAt=now;r.Status=publish?"Published":"Cancelled";
            if(publish){
                r.DeliveredAt=null;r.DeliveryNote=null;r.DeliveryProofId=null;r.DeliveryObjection=null;
                r.Visibility="Visible";r.ExecutionStage=0;r.CompletedAt=null;
                r.ClientJoinedAt=r.AgentJoinedAt=r.MeetingStartedAt=r.MeetingEndedAt=r.SessionReminderSentAt=null;
                if(r.SaleStage!=null)r.SaleStage="Searching";
                await db.Buyers.Where(b=>b.RequestId==r.Id && b.Status=="Pending").ExecuteUpdateAsync(u=>u.SetProperty(b=>b.Status,"Declined").SetProperty(b=>b.DecidedAt,now));
            }
            PaymentReview.Notify(db,p,r.ClientUserId,"تم استرداد كامل الدفعة تجريبياً");
        }
        p.UpdatedAt=now;
        return null;
    }

    private async Task SuspendAgentPayments(string agent,DateTime now)
    {
        var payments=await db.Payments.Include(x=>x.Offer).Include(x=>x.Request)
            .Where(x=>x.Offer.AgentUserId==agent && x.Offer.Status=="Accepted" &&
                (x.Status=="Pending" && x.Request.Status=="AwaitingPayment" || x.Status=="Paid" && x.EntitlementStatus=="Held" && x.Request.Status=="Active")).ToListAsync();
        foreach(var p in payments){
            if(p.Status=="Paid"){await PaymentReview.Flag(db,p);continue;}
            p.Status=p.EntitlementStatus="Cancelled";p.UpdatedAt=now;
            var acceptedAt=p.Offer.UpdatedAt;
            p.Offer.Status="Blocked";p.Offer.UpdatedAt=now;p.Request.Status="Published";p.Request.UpdatedAt=now;
            var alternatives=await db.Offers.Where(o=>o.RequestId==p.RequestId && o.Status=="Rejected" && o.UpdatedAt==acceptedAt && o.AgentUserId!=agent &&
                (o.SessionAt==null || o.SessionAt>now) && db.Users.Any(u=>u.Id==o.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved")
                && !db.Payments.Any(x=>x.OfferId==o.Id)).OrderByDescending(o=>o.Id).ToListAsync();
            foreach(var o in alternatives.DistinctBy(o=>o.AgentUserId)){o.Status="Pending";o.UpdatedAt=now;}
            PaymentReview.Notify(db,p,p.Request.ClientUserId,"الوكيل لم يعد متاحاً. يمكنك اختيار عرض آخر.");
        }
    }
}
