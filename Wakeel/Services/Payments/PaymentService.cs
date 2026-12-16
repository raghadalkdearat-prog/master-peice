using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;
namespace Wakeel.Services.Payments;

public sealed class CheckoutException(string message) : Exception(message);
public sealed class PaymentService(ApplicationDbContext db, IPaymentProvider provider, PaymentSettings settings)
{
    internal Task<Payment?> Lock(long id) => db.Payments.FromSqlInterpolated(
        $"SELECT * FROM dbo.Payments WITH (UPDLOCK, ROWLOCK) WHERE Id={id}")
        .Include(p=>p.Request).Include(p=>p.Offer).SingleOrDefaultAsync();

    public async Task<string> Start(long id,string uid,Uri origin)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var p=await Lock(id);
        if(p==null || p.Request.ClientUserId!=uid)throw new CheckoutException("المطالبة غير متاحة.");
        if(p.Request.Status!="AwaitingPayment" || p.Request.Visibility!="Visible" || p.Request.DeletedAt!=null ||
            p.Offer.Status!="Accepted" || p.Status is not ("Processing" or "Pending"))throw new CheckoutException("المطالبة غير متاحة للدفع.");
        if(!await db.Users.AnyAsync(u=>u.Id==p.Offer.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved"))
            throw new CheckoutException("تعذر بدء الدفع لأن الوكيل غير نشط أو غير معتمد.");
        var previous=await db.PaymentAttempts.SingleOrDefaultAsync(a=>a.PaymentId==id && a.Status=="Processing");
        if(previous!=null)
        {
            if(previous.ProviderName!=provider.Name)throw new CheckoutException("محاولة الدفع قيد التحقق.");
            return "/payments/cliq/"+previous.Id;
        }
        var attempt=new PaymentAttempt {PaymentId=id,AgentAmount=p.AgentAmount,OfficialFees=p.OfficialFees,ServiceFee=p.ServiceFee,
            MethodType=provider.Name=="Simulated"?"Bill":"CliQ",ProviderName=provider.Name,Status="Processing"};
        p.Status="Processing"; p.UpdatedAt=DateTime.UtcNow;
        if(provider.Name=="Simulated" && !p.BillReference.StartsWith("SIM-"))p.BillReference="SIM-"+p.BillReference;
        db.Add(attempt);
        await db.SaveChangesAsync();
        if(provider.Name=="CliQ")
        {
            // Commit the merchant reference before contacting the gateway. A timeout may follow acceptance.
            await tx.CommitAsync();
            var path="/payments/cliq/"+attempt.Id;
            var destination=new Uri(origin,path);
            try
            {
                var result=await provider.CreatePaymentAsync(new("PAY-"+attempt.Id,p.TotalAmount!.Value,p.Currency,
                    "Wakeel Sandbox",destination,destination,destination));
                attempt.MessageId=result.ProviderReference;
                attempt.ProviderReference=result.ProviderReference;
                attempt.InstructionId=result.InstructionId;
                await db.SaveChangesAsync();
            }
            catch(Exception ex) when(ex is HttpRequestException or OperationCanceledException or InvalidDataException or System.Text.Json.JsonException or KeyNotFoundException)
            {
                db.Add(Log(p,"payment.unconfirmed","لم يتم التحقق من استجابة إنشاء عملية CliQ"));
                await db.SaveChangesAsync();
            }
            return path;
        }
        var back=new Uri(origin,$"/payments/{id}/return?attempt={attempt.Id}");
        var checkout=await provider.CreatePaymentAsync(new("PAY-"+attempt.Id,p.TotalAmount!.Value,p.Currency,p.Request.Title,back,back,
            new Uri(origin,"/payments/webhook/"+provider.Name.ToLowerInvariant())));
        attempt.MessageId=attempt.ProviderReference=checkout.ProviderReference;
        await db.SaveChangesAsync();
        await tx.CommitAsync();
        return "/payments/cliq/"+attempt.Id;
    }
    public async Task Reconcile(string reference)
    {
        for(int retry=0;;retry++)
        {
            try { await Apply(reference); return; }
            catch(DbUpdateConcurrencyException) when(retry<2) {db.ChangeTracker.Clear();}
        }
    }
    public async Task DecideSimulation(string reference,string? uid,string decision)
    {
        if(provider.Name!="Simulated" || decision is not ("Paid" or "Failed" or "Expire"))throw new CheckoutException("إجراء غير متاح");
        await Apply(reference,uid,decision);
    }
    private async Task Apply(string reference,string? owner=null,string? decision=null)
    {
        var result=decision==null?await provider.GetStatusAsync(reference):null;
        var match=await db.PaymentAttempts.AsNoTracking().SingleOrDefaultAsync(a=>a.ProviderName==provider.Name && a.ProviderReference==reference);
        if(match==null)throw new CheckoutException("مرجع المحاولة غير معروف.");
        await using var tx=await db.Database.BeginTransactionAsync();
        var p=(await Lock(match.PaymentId))!;
        var a=await db.PaymentAttempts.SingleAsync(x=>x.Id==match.Id);
        if(owner!=null && p.Request.ClientUserId!=owner)throw new CheckoutException("المحاولة غير متاحة");
        if(a.Status!="Processing")return;
        if(decision!=null){
            var expired=a.CreatedAt.AddMinutes(settings.Timeout)<=DateTime.UtcNow;
            if(!expired && decision=="Expire")return;
            result=new ProviderStatus("PAY-"+a.Id,expired?"Cancelled":decision,a.TotalAmount!.Value,p.Currency);
        }
        if(result==null || result.State=="Processing")return;
        if(result.MerchantReference!="PAY-"+a.Id || result.Currency!="JOD" || result.Currency!=p.Currency ||
            result.Amount!=p.TotalAmount || result.Amount!=a.TotalAmount)
        {
            db.Add(Log(p,"payment.mismatch","اختلاف بيانات التحقق من المزوّد"));
            await db.SaveChangesAsync();await tx.CommitAsync();
            throw new CheckoutException("تعذر مطابقة بيانات الدفع.");
        }
        await Finish(p,a,result.State);
        await db.SaveChangesAsync();await tx.CommitAsync();
    }

    internal async Task Finish(Payment p,PaymentAttempt a,string state)
    {
        if(p.Status!="Processing" || a.Status!="Processing" || state is not ("Paid" or "Failed" or "Cancelled"))
            throw new CheckoutException("حالة غير متوافقة.");
        var now=DateTime.UtcNow;
        a.Status=state;a.FinishedAt=now;p.UpdatedAt=now;
        if(state=="Paid")
        {
            var eligible=await db.Users.AnyAsync(u=>u.Id==p.Offer.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved");
            var needsReview=!eligible || p.Request.Status!="AwaitingPayment" || p.Offer.Status!="Accepted";
            p.Status="Paid";p.PaidAt=now;p.MethodType=a.MethodType;p.MethodLabel=a.ProviderName=="Simulated"?"الدفع الإلكتروني":a.ProviderName;
            p.ReceiptNumber=(a.ProviderName=="Simulated"?"SIM-":"")+"RCT-"+Guid.NewGuid().ToString("N");
            p.EntitlementStatus="Held";p.Request.UpdatedAt=now;
            if(needsReview){
                if(p.Request.Status=="AwaitingPayment"){p.Request.PreviousStatus=p.Request.Status;p.Request.Status="Suspended";}
                await PaymentReview.Flag(db,p);
            }else{
            p.Request.Status="Active";p.Request.ExecutionStage=1;
            foreach(var recipient in new[]{p.Request.ClientUserId,p.Offer.AgentUserId})
                db.Add(new Notification{RecipientUserId=recipient,RequestId=p.RequestId,Type="Payment",Title="تم تأكيد الدفع",Body=p.Request.Title});
            }
        }
        else{
            p.Status="Pending";
            db.Add(new Notification{RecipientUserId=p.Request.ClientUserId,RequestId=p.RequestId,Type="Payment",Title=state=="Failed"?"فشلت محاولة الدفع":"أُلغيت محاولة الدفع",Body=p.Request.Title});
            if(p.Request.Status=="AwaitingPayment" && !await db.Users.AnyAsync(u=>u.Id==p.Offer.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved")){
                p.Offer.Status="Blocked";p.Offer.UpdatedAt=now;p.Status=p.EntitlementStatus="Cancelled";
                p.Request.Status="Published";p.Request.UpdatedAt=now;
                PaymentReview.Notify(db,p,p.Request.ClientUserId,"الوكيل لم يعد متاحاً. يمكنك اختيار عرض آخر.");
            }
        }
        db.Add(Log(p,"payment."+state.ToLowerInvariant(),"تأكيد نتيجة محاولة الدفع "+a.Id));
    }
    private static AuditLog Log(Payment p,string action,string reason)=>new(){Action=action,EntityName="Payment",RecordId=p.Id.ToString(),Reason=reason};
}
public record PaymentSettings(int Timeout);
