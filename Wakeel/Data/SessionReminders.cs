using System.Data;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

public sealed class SessionReminders(IServiceScopeFactory scopes,ILogger<SessionReminders> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken token){
        using var timer=new PeriodicTimer(TimeSpan.FromSeconds(15));
        do{
            try{
                using var scope=scopes.CreateScope();var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable,token);
                var now=DateTime.UtcNow;
                var due=await db.Requests.Include(r=>r.Offers).Where(r=>r.Status=="Active" && r.ServiceType=="Daleel" && r.SessionReminderSentAt==null &&
                    r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" && p.Offer.SessionAt<=now)).ToListAsync(token);
                foreach(var r in due){
                    var agent=r.Offers.Single(o=>o.Status=="Accepted").AgentUserId;
                    foreach(var user in new[]{r.ClientUserId,agent})db.Add(new Notification{RequestId=r.Id,RecipientUserId=user,Type="Request",Title="حان موعد جلسة دليلك",Body=r.Title});
                    r.SessionReminderSentAt=now;
                }
                if(due.Count>0)await db.SaveChangesAsync(token);await tx.CommitAsync(token);
            }catch(OperationCanceledException) when(token.IsCancellationRequested){return;}
            catch(Exception ex){logger.LogError(ex,"Could not deliver session reminders");}
        }while(await timer.WaitForNextTickAsync(token));
    }
}
