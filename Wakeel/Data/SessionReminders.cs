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
                var due=await db.Requests.Include(r=>r.Offers).Where(r=>r.Status=="Active" && r.ServiceType=="Daleel" && r.Visibility=="Visible" &&
                    r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" && p.Offer.SessionAt<=now)).ToListAsync(token);
                foreach(var r in due){
                    if(await CancellationWorkflow.Pending(db,r.Id)!=null)continue;
                    var offer=r.Offers.Single(o=>o.Status=="Accepted");
                    var state=DaleelWorkflow.State(r,offer.SessionAt,now);
                    if(state is "no-show" or "interrupted"){
                        var events=await DaleelWorkflow.Events(db,r.Id);
                        if(events.Any(e=>e.Action==DaleelWorkflow.Prefix+state && DaleelWorkflow.Read(e)?.Room==r.MeetingRoomId))continue;
                        var title=state=="no-show"?"لم تبدأ جلسة دليلك ضمن مهلة الحضور":"توقفت جلسة دليلك بعد مهلة إعادة الاتصال";
                        DaleelWorkflow.Record(db,r,state,null,title,new(r.MeetingRoomId,offer.SessionAt));
                        await DaleelWorkflow.Notify(db,r,title,admins:true);
                    }else if(r.SessionReminderSentAt==null){
                        await DaleelWorkflow.Notify(db,r,"حان موعد جلسة دليلك");
                        r.SessionReminderSentAt=now;
                    }
                }
                if(due.Count>0)await db.SaveChangesAsync(token);await tx.CommitAsync(token);
            }catch(OperationCanceledException) when(token.IsCancellationRequested){return;}
            catch(Exception ex){logger.LogError(ex,"Could not deliver session reminders");}
        }while(await timer.WaitForNextTickAsync(token));
    }
}
