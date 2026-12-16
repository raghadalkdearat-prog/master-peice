using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

namespace Wakeel.Services.Payments;

public sealed class PayPalCheckoutService(
    ApplicationDbContext db, PaymentService payments, PayPalGateway gateway, PayPalOptions options)
{
    internal const string Name="PayPal";
    private const string CaptureStarted="capture-requested";

    public async Task<string> Create(long id,string uid)
    {
        if(!options.Ready)throw new CheckoutException("الدفع عبر PayPal غير متاح حاليًا.");
        await using var tx=await db.Database.BeginTransactionAsync();
        var p=Owned(await payments.Lock(id),uid);
        if(p.Request.Status!="AwaitingPayment" || p.Request.Visibility!="Visible" || p.Request.DeletedAt!=null ||
           p.Offer.Status!="Accepted" || p.Status is not ("Pending" or "Processing") ||
           !await db.Users.AnyAsync(u=>u.Id==p.Offer.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved"))
            throw new CheckoutException("المطالبة غير متاحة للدفع.");
        var existing=await Active(id);
        if(existing!=null){
            if(existing.ProviderName!=Name || existing.MessageId!=null || existing.ProviderReference==null)
                throw new CheckoutException("هناك محاولة دفع قيد التحقق.");
            return existing.ProviderReference;
        }

        var a=new PaymentAttempt {
            PaymentId=id,AgentAmount=p.AgentAmount,OfficialFees=p.OfficialFees,ServiceFee=p.ServiceFee,
            ProviderAmount=options.Quote(p.TotalAmount!.Value),MethodType=Name,ProviderName=Name,Status="Processing"
        };
        if(a.ProviderAmount<=0)throw new CheckoutException("تعذّر حساب مبلغ الدفع.");
        p.Status="Processing";p.UpdatedAt=DateTime.UtcNow;
        db.Add(a);await db.SaveChangesAsync();
        var order=await gateway.Create(Reference(a),a.ProviderAmount.Value);
        a.ProviderReference=PayPalGateway.Field(order,"id")??throw new InvalidDataException("PayPal order ID missing.");
        await db.SaveChangesAsync();await tx.CommitAsync();
        return a.ProviderReference;
    }

    public async Task<string> Capture(long id,string uid,string? order)
    {
        await using(var tx=await db.Database.BeginTransactionAsync()){
            var p=Owned(await payments.Lock(id),uid);
            var a=await Active(id);
            if(a==null && p.Status=="Paid" && await db.PaymentAttempts.AnyAsync(x=>x.PaymentId==id &&
                x.ProviderName==Name && x.Status=="Paid" && (order==null || x.ProviderReference==order)))return "Paid";
            if(a?.ProviderName!=Name || a.ProviderReference==null || (order!=null && order!=a.ProviderReference) ||
               (order==null && a.MessageId!=CaptureStarted))
                throw new CheckoutException("محاولة PayPal غير متاحة.");
            if(a.MessageId!=CaptureStarted){
                var approved=await gateway.Order(a.ProviderReference);
                if(PayPalGateway.Field(approved,"status")!="APPROVED")
                    throw new CheckoutException("وافِق على الدفعة في PayPal أولًا.");
                if(PayPalGateway.Field(approved,"id")!=a.ProviderReference ||
                   !approved.TryGetProperty("purchase_units",out var units) || units.GetArrayLength()!=1 ||
                   PayPalGateway.Field(units[0],"custom_id")!=Reference(a) ||
                   !units[0].TryGetProperty("amount",out var amount) || !PayPalGateway.MatchesAmount(amount,a.ProviderAmount))
                    throw new CheckoutException("تعذّرت مطابقة مبلغ الدفع.");
            }
            a.MessageId=CaptureStarted;
            await db.SaveChangesAsync();await tx.CommitAsync();
        }
        return await Complete(id,capture:true);
    }

    public async Task Cancel(long id,string uid,string? order)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var p=Owned(await payments.Lock(id),uid);
        var a=await Active(id);
        if(a==null)return;
        if(order==null || a.ProviderReference!=order)
            throw new CheckoutException("تغيّرت محاولة الدفع. حدّث الصفحة للتحقق من الحالة.");
        if(a.ProviderName!=Name || a.MessageId!=null)
            throw new CheckoutException("محاولة الدفع قيد التأكيد.");
        await payments.Finish(p,a,"Cancelled");
        await db.SaveChangesAsync();await tx.CommitAsync();
    }

    internal async Task<string> Complete(long id,bool capture=false)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var p=await payments.Lock(id);
        var a=await Active(id);
        if(p==null || a?.ProviderName!=Name || a.MessageId!=CaptureStarted || a.ProviderReference==null)
            return p?.Status??"Pending";
        var order=capture?await gateway.Capture(a.ProviderReference):await gateway.Order(a.ProviderReference);
        if(PayPalGateway.Field(order,"id")!=a.ProviderReference)
            throw new CheckoutException("تعذّرت مطابقة مرجع الدفع.");
        if(PayPalGateway.Field(order,"status")=="VOIDED"){
            await payments.Finish(p,a,"Cancelled");
        }else{
            if(!order.TryGetProperty("purchase_units",out var units) || units.GetArrayLength()!=1 ||
               !units[0].TryGetProperty("payments",out var details) ||
               !details.TryGetProperty("captures",out var captures) || captures.GetArrayLength()==0)
                return "Processing";
            if(captures.GetArrayLength()!=1 || PayPalGateway.Field(units[0],"custom_id")!=Reference(a) ||
               !captures[0].TryGetProperty("amount",out var amount) || !PayPalGateway.MatchesAmount(amount,a.ProviderAmount) ||
               a.TotalAmount!=p.TotalAmount || p.Currency!="JOD")
                throw new CheckoutException("تعذّرت مطابقة مبلغ الدفع.");
            var state=PayPalGateway.Field(captures[0],"status");
            if(state=="COMPLETED"){
                a.InstructionId=PayPalGateway.Field(captures[0],"id")??throw new InvalidDataException("PayPal capture ID missing.");
                await payments.Finish(p,a,"Paid");
            }else if(state is "DECLINED" or "DENIED" or "FAILED"){
                await payments.Finish(p,a,"Failed");
            }else return "Processing";
        }
        await db.SaveChangesAsync();await tx.CommitAsync();
        return a.Status;
    }

    private Task<PaymentAttempt?> Active(long payment)=>db.PaymentAttempts.SingleOrDefaultAsync(a=>a.PaymentId==payment && a.Status=="Processing");
    private static string Reference(PaymentAttempt a)=>"PAY-"+a.Id;
    private static Payment Owned(Payment? p,string uid)=>p?.Request.ClientUserId==uid?p:throw new CheckoutException("المطالبة غير متاحة.");
}

public sealed class PayPalPolling(IServiceScopeFactory scopes,PayPalOptions options,ILogger<PayPalPolling> logger):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        if(!options.Ready)return;
        using var timer=new PeriodicTimer(TimeSpan.FromSeconds(20));
        while(await timer.WaitForNextTickAsync(stop)){
            try{
                await using var scope=scopes.CreateAsyncScope();
                var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var ids=await db.PaymentAttempts.Where(a=>a.ProviderName=="PayPal" && a.Status=="Processing" && a.MessageId=="capture-requested")
                    .Select(a=>a.PaymentId).ToListAsync(stop);
                foreach(var id in ids){
                    await using var unit=scopes.CreateAsyncScope();
                    try{await unit.ServiceProvider.GetRequiredService<PayPalCheckoutService>().Complete(id);}
                    catch(Exception e) when(!stop.IsCancellationRequested){logger.LogWarning("PayPal checkout {PaymentId} awaiting reconciliation ({Type}).",id,e.GetType().Name);}
                }
                var topUps=await db.WalletTopUps.Where(t=>t.ProviderName=="PayPal" && t.Status=="Processing" && t.CaptureStartedAt!=null)
                    .Select(t=>t.MerchantReference).ToListAsync(stop);
                foreach(var reference in topUps){
                    await using var unit=scopes.CreateAsyncScope();
                    try{await unit.ServiceProvider.GetRequiredService<PayPalWalletService>().Complete(reference);}
                    catch(Exception e) when(!stop.IsCancellationRequested){logger.LogWarning("PayPal wallet top-up awaiting reconciliation ({Type}).",e.GetType().Name);}
                }
            }catch(Exception e) when(!stop.IsCancellationRequested){logger.LogWarning("PayPal reconciliation unavailable ({Type}).",e.GetType().Name);}
        }
    }
}
