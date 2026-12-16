using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using System.Text.Json;
using Wakeel.Models;
using Wakeel.Services.Payments;
using Wakeel.Data;

namespace Wakeel.Controllers;

public partial class AdminWorkspaceController
{
    private sealed class RefundPrepared : StatusCodeResult
    {
        internal RefundPrepared() : base(202) {}
    }

    private async Task<IActionResult?> ResolvePayment(string action,long id,Command command,string actor,DateTime now,
        IDbContextTransaction tx,bool disputeDecision=false,bool cancellationDecision=false,string? flow=null)
    {
        var p=await db.Payments.FromSqlInterpolated($"SELECT * FROM dbo.Payments WITH (UPDLOCK,ROWLOCK) WHERE Id={id}")
            .Include(x=>x.Request).Include(x=>x.Offer).SingleOrDefaultAsync();
        if(p==null)return Fail("الدفعة غير موجودة.");
        var settle=action=="payment.settle";
        if(!cancellationDecision && await CancellationWorkflow.Pending(db,p.RequestId)!=null)
            return Fail("راجع طلب الإلغاء من تفاصيل المعاملة.");
        if(!settle && !disputeDecision && p.Request.DeliveryObjection!=null)
            return Fail("سجّل قرار الاسترداد من مراجعة اعتراض التسليم.");
        if(settle && p.EntitlementStatus=="Settled")return Fail("سُجّل هذا المستحق سابقاً.");
        if(!settle && p.Status=="Refunded")return Json(new{ok=true});
        if(p.Status!="Paid" || p.EntitlementStatus!="Held")return Fail("يلزم وجود دفعة مدفوعة ومستحق محجوز.");
        if(settle){
            if(await db.AuditLogs.AnyAsync(l=>l.Action=="payment.review" && l.RecordId==id.ToString()))return Fail("هذه الدفعة تحتاج قرار استرداد.");
            if(p.Request.Status!="Completed" || p.SettlementHold || p.Request.DeliveryObjection!=null)
                return Fail("يتطلب التسجيل معاملة مكتملة دون اعتراض أو تعليق مالي.");
            var reference=command.TransferReference?.Trim();
            var today=DateOnly.FromDateTime(now.AddHours(3));
            if(command.TransferMethod is not ("bank" or "cliq" or "cash") ||
                command.TransferDate is not DateOnly transferDate || transferDate>today ||
                (p.PaidAt is DateTime paidAt && transferDate<DateOnly.FromDateTime(paidAt.AddHours(3))) ||
                reference?.Length is not (>=1 and <=100) || reference.Any(char.IsControl))
                return Fail("تحقق من طريقة التحويل وتاريخه ورقمه المرجعي.");
            p.SettledAt=now;p.SettledByUserId=actor;p.EntitlementStatus="Settled";
            db.AuditLogs.Add(new AuditLog{
                ActorUserId=actor, Action="payment.payout.external", EntityName="Payment",
                RecordId=id.ToString(), Reason=reference,
                AfterJson=System.Text.Json.JsonSerializer.Serialize(new {
                    method=command.TransferMethod, date=transferDate, reference, amount=p.AgentAmount
                })
            });
            PaymentReview.Notify(db,p,p.Offer.AgentUserId,"تم تسجيل تحويل أتعابك");
        }else{
            if(string.IsNullOrWhiteSpace(command.Reason))return Fail("أدخل سبب قرار الاسترداد.");
            if(command.Status is not (null or "cancel" or "republish"))return Fail("قرار الطلب غير صالح.");
            var attempt=await db.PaymentAttempts.SingleOrDefaultAsync(a=>a.PaymentId==id && a.Status=="Paid");
            if(attempt is {ProviderName:"PayPal",InstructionId:not null} && paypalOptions.Ready){
                var intent=flow??(disputeDecision?"delivery":cancellationDecision?"cancellation":"payment");
                var pending=await PayPalRefundIntent(id);
                var decision=JsonSerializer.Serialize(new {intent,command.Status});
                if(pending!=null && pending.AfterJson!=decision)
                    return Fail("يُرجى متابعة قرار الاسترداد الأصلي.");
                if(pending==null){
                    p.SettlementHold=true;
                    db.AuditLogs.Add(new AuditLog{
                        ActorUserId=actor,Action="payment.paypal-refund-pending",EntityName="Payment",RecordId=id.ToString(),
                        Reason=command.Reason.Trim(),AfterJson=decision
                    });
                    await db.SaveChangesAsync();await tx.CommitAsync();
                    return new RefundPrepared();
                }
                command.Reason=pending.Reason;
                try{
                    var refund=await paypal.Refund(attempt.InstructionId,attempt.ProviderRefundReference);
                    attempt.ProviderRefundReference??=PayPalGateway.Field(refund,"id");
                    if(attempt.ProviderRefundReference==null || PayPalGateway.Field(refund,"id")!=attempt.ProviderRefundReference ||
                       PayPalGateway.Field(refund,"status")!="COMPLETED" || !refund.TryGetProperty("amount",out var amount) ||
                       !PayPalGateway.MatchesAmount(amount,attempt.ProviderAmount))
                        return await HoldPayPalRefund(db,p,tx);
                }catch(Exception ex) when(ex is HttpRequestException or OperationCanceledException or InvalidDataException or JsonException){
                    return await HoldPayPalRefund(db,p,tx);
                }
                pending.Action="payment.paypal-refund-completed";
            }else if(attempt?.ProviderName!="Simulated")return Fail("الاسترداد غير متاح لهذه الدفعة عبر المنصة.");
            var publish=command.Status=="republish";
            p.Status="Refunded";p.EntitlementStatus="Cancelled";p.SettlementHold=false;p.RefundReason=command.Reason.Trim();p.RefundedAt=now;p.RefundedByUserId=actor;
            if(!publish && p.Request.Status!="Cancelled")
                await Wakeel.Data.DeliveryWorkflow.NotifyParties(db,p.Request,cancellationDecision
                    ?"وافقت الإدارة على الإلغاء واسترداد كامل الدفعة":disputeDecision
                    ?"قررت الإدارة استرداد كامل الدفعة وإلغاء المعاملة":"أُلغيت المعاملة",command.Reason?.Trim());
            p.Offer.Status="Cancelled";p.Offer.UpdatedAt=now;
            var r=p.Request;r.PreviousStatus=null;r.UpdatedAt=now;r.Status=publish?"Published":"Cancelled";
            if(publish){
                r.DeliveredAt=null;r.DeliveryNote=null;r.DeliveryProofId=null;r.DeliveryObjection=null;
                r.Visibility="Visible";r.ExecutionStage=0;r.CompletedAt=null;
                r.ClientJoinedAt=r.AgentJoinedAt=r.MeetingStartedAt=r.MeetingEndedAt=r.SessionReminderSentAt=null;
                if(r.SaleStage!=null)r.SaleStage="Searching";
                await db.Buyers.Where(b=>b.RequestId==r.Id && b.Status=="Pending").ExecuteUpdateAsync(u=>u.SetProperty(b=>b.Status,"Declined").SetProperty(b=>b.DecidedAt,now));
            }
            PaymentReview.Notify(db,p,r.ClientUserId,"تم تسجيل استرداد كامل الدفعة");
        }
        p.UpdatedAt=now;
        return null;
    }

    private Task<AuditLog?> PayPalRefundIntent(long id)=>db.AuditLogs.SingleOrDefaultAsync(l=>
        l.Action=="payment.paypal-refund-pending" && l.RecordId==id.ToString());

    private async Task<IActionResult> HoldPayPalRefund(ApplicationDbContext context,Payment payment,IDbContextTransaction tx)
    {
        await PaymentReview.Flag(context,payment);
        await context.SaveChangesAsync();await tx.CommitAsync();
        return Fail("الاسترداد بانتظار التأكيد من PayPal. راجع نفس القرار مرة أخرى للتحقق.");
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
