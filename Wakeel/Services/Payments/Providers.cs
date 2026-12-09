using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
namespace Wakeel.Services.Payments;

public record CheckoutRequest(string MerchantReference, decimal Amount, string Currency, string Description, Uri ReturnUrl, Uri CancelUrl, Uri NotificationUrl);
public record Checkout(string ProviderReference, string Url, string? InstructionId = null);
public record ProviderStatus(string MerchantReference, string State, decimal Amount, string Currency);
public interface IPaymentProvider
{
    string Name {get;}
    Task<Checkout> CreatePaymentAsync(CheckoutRequest request);
    Task<ProviderStatus?> GetStatusAsync(string reference);
    bool ValidateNotification(byte[] body,string timestamp,string signature);
}
public sealed class SimulatedPaymentProvider(IServiceScopeFactory scopes):IPaymentProvider
{
    public string Name=>"Simulated";
    public Task<Checkout> CreatePaymentAsync(CheckoutRequest request){
        if(request.Amount<=0 || request.Currency!="JOD" || !(request.MerchantReference.StartsWith("PAY-") || request.MerchantReference.StartsWith("TOP-")))
            throw new ArgumentException("بيانات المحاولة غير صحيحة.");
        return Task.FromResult(new Checkout("SIM-"+Guid.NewGuid().ToString("N"),"/sim/bank/"+Uri.EscapeDataString(request.MerchantReference)));
    }
    public async Task<ProviderStatus?> GetStatusAsync(string reference){
        using var scope=scopes.CreateScope();
        var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var attempt=await db.PaymentAttempts.AsNoTracking().Where(a=>a.ProviderName==Name && a.ProviderReference==reference)
            .Select(a=>new ProviderStatus("PAY-"+a.Id,a.Status,a.TotalAmount!.Value,a.Payment.Currency)).SingleOrDefaultAsync();
        return attempt??await db.WalletTopUps.AsNoTracking().Where(t=>t.ProviderName==Name && t.ProviderMessageId==reference)
            .Select(t=>new ProviderStatus(t.MerchantReference,t.Status,t.Amount,"JOD")).SingleOrDefaultAsync();
    }
    public bool ValidateNotification(byte[] body,string timestamp,string signature)=>false;
}