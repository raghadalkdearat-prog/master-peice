using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
namespace Wakeel.Services.Payments;
public static class WalletSettlement
{
    // The unmodified CliQ client accepts PAY-prefixed merchant references only.
    public static string ExternalReference(string topUp)=> "PAY-WALLET-"+topUp;
    public static async Task Poll(ApplicationDbContext db,IPaymentProvider provider,CancellationToken ct){
        var rows=await db.WalletTopUps.AsNoTracking().Where(t=>t.ProviderName=="CliQ" && t.Status=="Processing" && t.ProviderMessageId!=null)
            .Select(t=>new {t.MerchantReference,t.ProviderMessageId,t.Amount}).ToListAsync(ct);
        foreach(var row in rows){
            ct.ThrowIfCancellationRequested();
            var status=await provider.GetStatusAsync(row.ProviderMessageId!);
            if(status==null || status.Currency!="JOD" || status.Amount!=row.Amount || status.MerchantReference!=ExternalReference(row.MerchantReference))continue;
            if(status.State=="Paid")await db.Database.ExecuteSqlInterpolatedAsync($"EXEC dbo.CompleteWalletTopUp {row.MerchantReference}",ct);
            else if(status.State is "Failed" or "Cancelled")await db.Database.ExecuteSqlInterpolatedAsync($"EXEC dbo.FailWalletTopUp {row.MerchantReference},{status.State}",ct);
        }
    }
}