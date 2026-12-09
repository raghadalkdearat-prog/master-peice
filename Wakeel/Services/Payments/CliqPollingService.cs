using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
namespace Wakeel.Services.Payments;
public sealed class CliqPollingService(IServiceScopeFactory scopes,ILogger<CliqPollingService> log):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer=new PeriodicTimer(TimeSpan.FromSeconds(5));
        while(await timer.WaitForNextTickAsync(stop))
        {
            try
            {
                await using var read=scopes.CreateAsyncScope();
                var db=read.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var refs=await db.PaymentAttempts.AsNoTracking().Where(a=>a.ProviderName=="CliQ" &&
                    a.Status=="Processing" && a.MessageId!=null).Select(a=>a.MessageId!).ToListAsync(stop);
                await WalletSettlement.Poll(db,read.ServiceProvider.GetRequiredService<IPaymentProvider>(),stop);
                foreach(var reference in refs)
                {
                    stop.ThrowIfCancellationRequested();
                    await using var unit=scopes.CreateAsyncScope();
                    try{await unit.ServiceProvider.GetRequiredService<PaymentService>().Reconcile(reference);}
                    catch(Exception ex) when(!stop.IsCancellationRequested){log.LogWarning("CliQ status unavailable ({Type}).",ex.GetType().Name);}
                }
            }
            catch(Exception ex) when(!stop.IsCancellationRequested){log.LogWarning("CliQ polling unavailable ({Type}).",ex.GetType().Name);}
        }
    }
}