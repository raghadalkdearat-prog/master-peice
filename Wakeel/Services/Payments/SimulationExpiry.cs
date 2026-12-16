using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
namespace Wakeel.Services.Payments;
public sealed class SimulationExpiry(IServiceScopeFactory scopes,PaymentSettings settings,ILogger<SimulationExpiry> logger):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop){
        using var timer=new PeriodicTimer(TimeSpan.FromSeconds(5));
        while(await timer.WaitForNextTickAsync(stop)){
            try{
                using var scope=scopes.CreateScope();
                var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                if(await db.WalletTopUps.AnyAsync(t=>t.Status=="Processing" && t.ExpiresAt<=DateTime.UtcNow && t.CaptureStartedAt==null,stop))
                    await db.Database.ExecuteSqlRawAsync("EXEC dbo.ExpireWalletTopUps",stop);
                var cutoff=DateTime.UtcNow.AddMinutes(-settings.Timeout);
                var refs=await db.PaymentAttempts.Where(a=>a.Status=="Processing"&&a.ProviderName=="Simulated"&&a.CreatedAt<=cutoff&&a.ProviderReference!=null)
                    .Select(a=>a.ProviderReference!).ToListAsync(stop);
                foreach(var reference in refs){using var item=scopes.CreateScope();await item.ServiceProvider.GetRequiredService<PaymentService>().DecideSimulation(reference,null,"Expire");}
            }catch(Exception e) when(!stop.IsCancellationRequested){logger.LogWarning("Simulation expiry failed ({Type})",e.GetType().Name);}
        }
    }
}
