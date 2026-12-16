using System.Data;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

namespace Wakeel.Services.Payments;

public sealed class PayPalWalletService(ApplicationDbContext db,PayPalGateway gateway,PayPalOptions options)
{
    public record Review(string Reference,decimal Amount,decimal UsdAmount,string State,
        string? Order,bool CapturePending,string? ClientId,string Provider="PayPal");

    private const string Name=PayPalCheckoutService.Name;

    public async Task<Review?> Pending(string uid)
    {
        var row=await db.WalletTopUps.AsNoTracking().SingleOrDefaultAsync(t=>t.UserId==uid &&
            t.ProviderName==Name && t.Status=="Processing" && (t.ExpiresAt>DateTime.UtcNow || t.CaptureStartedAt!=null));
        return row==null?null:ToReview(row);
    }

    public async Task<Review> Begin(string uid,decimal amount,int timeout)
    {
        EnsureReady();
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var row=await db.WalletTopUps.FromSqlInterpolated(
            $"SELECT * FROM dbo.WalletTopUps WITH (UPDLOCK,HOLDLOCK) WHERE UserId={uid} AND ProviderName='PayPal' AND Status='Processing'")
            .SingleOrDefaultAsync();
        var now=DateTime.UtcNow;
        if(row!=null && (row.ExpiresAt>now || row.CaptureStartedAt!=null))return ToReview(row);
        if(row!=null){
            row.Status="Expired";row.CompletedAt=now;
            await db.SaveChangesAsync();
        }
        var quote=options.Quote(amount);
        if(quote<=0)throw new CheckoutException("تعذّر حساب مبلغ الشحن.");
        row=new WalletTopUp{
            UserId=uid,Amount=amount,ProviderAmount=quote,ProviderName=Name,Status="Processing",
            MerchantReference="TOP-"+Guid.NewGuid().ToString("N"),CreatedAt=now,ExpiresAt=now.AddMinutes(timeout)
        };
        db.WalletTopUps.Add(row);
        await db.SaveChangesAsync();await tx.CommitAsync();
        return ToReview(row);
    }

    public async Task<string> Create(string reference,string uid)
    {
        EnsureReady();
        await using var tx=await db.Database.BeginTransactionAsync();
        var row=await Lock(reference,uid);
        if(!CanStart(row))throw new CheckoutException("انتهت محاولة الشحن أو أنها قيد التأكيد.");
        if(row.ProviderMessageId!=null)return row.ProviderMessageId;
        var order=await gateway.Create(row.MerchantReference,row.ProviderAmount!.Value);
        row.ProviderMessageId=PayPalGateway.Field(order,"id")??throw new InvalidDataException("PayPal order ID missing.");
        await db.SaveChangesAsync();await tx.CommitAsync();
        return row.ProviderMessageId;
    }

    public async Task<string> Capture(string reference,string uid,string? orderId)
    {
        EnsureReady();
        await using(var tx=await db.Database.BeginTransactionAsync()){
            var row=await Lock(reference,uid);
            if(row.ProviderMessageId==null || orderId!=row.ProviderMessageId)
                throw new CheckoutException("مرجع شحن PayPal غير متاح.");
            if(row.Status=="Paid")return row.Status;
            if(row.Status!="Processing" || row.CaptureStartedAt==null && row.ExpiresAt<=DateTime.UtcNow)
                throw new CheckoutException("انتهت محاولة الشحن. ابدأ محاولة أخرى.");
            if(row.CaptureStartedAt==null){
                var order=await gateway.Order(orderId);
                if(PayPalGateway.Field(order,"status")!="APPROVED")
                    throw new CheckoutException("وافِق على الدفعة في PayPal أولًا.");
                VerifyAmount(PurchaseUnit(order,row),row);
                row.CaptureStartedAt=DateTime.UtcNow;
                await db.SaveChangesAsync();
            }
            await tx.CommitAsync();
        }
        return await Complete(reference,uid);
    }

    public async Task<string> Cancel(string reference,string uid,string? orderId)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var row=await Lock(reference,uid);
        if(row.Status!="Processing")return row.Status;
        if(row.CaptureStartedAt!=null)throw new CheckoutException("شحن الرصيد قيد التحقق.");
        if(row.ProviderMessageId!=orderId)throw new CheckoutException("تغيّرت محاولة الشحن. افتحها مرة أخرى.");
        Finish(row,"Cancelled");
        await db.SaveChangesAsync();await tx.CommitAsync();
        return row.Status;
    }

    public async Task<string> Status(string reference,string uid)
    {
        var row=await db.WalletTopUps.AsNoTracking().SingleOrDefaultAsync(t=>t.MerchantReference==reference &&
            t.UserId==uid && t.ProviderName==Name)??throw new CheckoutException("محاولة الشحن غير متاحة.");
        return row.Status=="Processing" && row.CaptureStartedAt==null && row.ExpiresAt<=DateTime.UtcNow?"Expired":row.Status;
    }

    internal async Task<string> Complete(string reference,string? uid=null)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var row=await Lock(reference,uid);
        if(row.Status!="Processing" || row.CaptureStartedAt==null || row.ProviderMessageId==null)return row.Status;
        JsonElement order;
        try{
            order=await gateway.Order(row.ProviderMessageId);
            if(PayPalGateway.Field(order,"status")=="APPROVED"){
                var pendingUnit=PurchaseUnit(order,row);
                if(!Captures(pendingUnit,out _)){
                    VerifyAmount(pendingUnit,row);
                    order=await gateway.Capture(row.ProviderMessageId,reportDecline:true);
                }
            }
        }catch(PayPalGateway.FundingDeclined){
            Finish(row,"Failed");
            await db.SaveChangesAsync();await tx.CommitAsync();
            return row.Status;
        }
        if(PayPalGateway.Field(order,"id")!=row.ProviderMessageId)throw new CheckoutException("تعذّرت مطابقة مرجع الشحن.");
        if(PayPalGateway.Field(order,"status")=="VOIDED"){
            Finish(row,"Cancelled");
        }else{
            var unit=PurchaseUnit(order,row);
            if(!Captures(unit,out var captures))return row.Status;
            if(captures.GetArrayLength()!=1)throw new CheckoutException("تعذّرت مطابقة مبلغ الشحن.");
            VerifyAmount(captures[0],row);
            var state=PayPalGateway.Field(captures[0],"status");
            if(state=="COMPLETED"){
                row.ProviderCaptureId=PayPalGateway.Field(captures[0],"id")
                    ??throw new InvalidDataException("PayPal capture ID missing.");
                await db.SaveChangesAsync();
                await db.Database.ExecuteSqlInterpolatedAsync($"EXEC dbo.CompleteWalletTopUp {row.MerchantReference}");
                if(!await db.WalletTopUps.AsNoTracking().AnyAsync(t=>t.Id==row.Id && t.Status=="Paid"))
                    throw new CheckoutException("تعذّر تسجيل الرصيد. سنعيد التحقق من الدفعة.");
                await tx.CommitAsync();
                return "Paid";
            }
            if(state is not ("DECLINED" or "DENIED" or "FAILED"))return row.Status;
            Finish(row,"Failed");
        }
        await db.SaveChangesAsync();await tx.CommitAsync();
        return row.Status;
    }

    private static void VerifyAmount(JsonElement payment,WalletTopUp row)
    {
        if(!payment.TryGetProperty("amount",out var amount) || !PayPalGateway.MatchesAmount(amount,row.ProviderAmount))
            throw new CheckoutException("تعذّرت مطابقة مبلغ الشحن.");
    }

    private static bool Captures(JsonElement unit,out JsonElement captures)
    {
        captures=default;
        return unit.TryGetProperty("payments",out var details) && details.TryGetProperty("captures",out captures) &&
            captures.ValueKind==JsonValueKind.Array && captures.GetArrayLength()>0;
    }

    private static JsonElement PurchaseUnit(JsonElement order,WalletTopUp row)
    {
        if(PayPalGateway.Field(order,"id")!=row.ProviderMessageId ||
            !order.TryGetProperty("purchase_units",out var units) || units.ValueKind!=JsonValueKind.Array ||
            units.GetArrayLength()!=1 || PayPalGateway.Field(units[0],"custom_id")!=row.MerchantReference)
            throw new CheckoutException("تعذّرت مطابقة مرجع الشحن.");
        return units[0];
    }

    private async Task<WalletTopUp> Lock(string reference,string? uid)
    {
        var row=await db.WalletTopUps.FromSqlInterpolated(
            $"SELECT * FROM dbo.WalletTopUps WITH (UPDLOCK,ROWLOCK) WHERE MerchantReference={reference} AND ProviderName='PayPal'")
            .SingleOrDefaultAsync(t=>uid==null || t.UserId==uid);
        return row??throw new CheckoutException("محاولة الشحن غير متاحة.");
    }

    private Review ToReview(WalletTopUp row)=>new(row.MerchantReference,row.Amount,row.ProviderAmount!.Value,
        row.Status,row.ProviderMessageId,row.CaptureStartedAt!=null,options.Ready?options.ClientId:null);
    private void EnsureReady(){if(!options.Ready)throw new CheckoutException("شحن الرصيد عبر PayPal غير متاح حاليًا.");}
    private static bool CanStart(WalletTopUp row)=>row.Status=="Processing" && row.CaptureStartedAt==null && row.ExpiresAt>DateTime.UtcNow;
    private static void Finish(WalletTopUp row,string state){row.Status=state;row.CompletedAt=DateTime.UtcNow;}
}
