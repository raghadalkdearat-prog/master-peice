using Microsoft.EntityFrameworkCore;
using Wakeel.Models;
namespace Wakeel.Data;

internal static class DeliveryWorkflow
{
    internal static IQueryable<Request> Locked(ApplicationDbContext db,long id) =>
        db.Requests.FromSqlInterpolated($"SELECT * FROM dbo.Requests WITH (UPDLOCK,ROWLOCK) WHERE Id={id}");

    internal static void Notice(ApplicationDbContext db,Request request,string recipient,string title,string? body=null) =>
        db.Notifications.Add(new Notification{Type="Request",RequestId=request.Id,RecipientUserId=recipient,Title=title,Body=body??request.Title});

    internal static async Task NotifyParties(ApplicationDbContext db,Request request,string title,string? body=null)
    {
        Notice(db,request,request.ClientUserId,title,body);
        var agent=await db.Offers.Where(o=>o.RequestId==request.Id && o.Status=="Accepted").Select(o=>o.AgentUserId).SingleOrDefaultAsync();
        if(agent!=null && agent!=request.ClientUserId)Notice(db,request,agent,title,body);
    }

    internal static bool Delivered(Request r)=>r.ServiceType=="Transaction" && r.ExecutionStage==3 && r.DeliveredAt.HasValue;

    internal static async Task Complete(ApplicationDbContext db,Request r,string title,string? body=null){
        r.Status="Completed";r.CompletedAt=r.UpdatedAt=DateTime.UtcNow;r.DeliveryObjection=null;
        await NotifyParties(db,r,title,body);
    }

    internal static IQueryable<Request> Eligible(ApplicationDbContext db,long id)=>Locked(db,id)
        .Where(r=>r.ServiceType=="Transaction" && r.Visibility=="Visible" && r.DeletedAt==null &&
            r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted"));
}

internal sealed class DeliveryConfirmationWorker(IServiceScopeFactory scopes,IConfiguration config,ILogger<DeliveryConfirmationWorker> log):BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken token)
    {
        int minutes=config.GetValue("Request:AutoConfirmMinutes",4320);
        if(minutes<1)throw new InvalidOperationException("Request:AutoConfirmMinutes must be positive.");
        using var timer=new PeriodicTimer(TimeSpan.FromSeconds(5));
        while(await timer.WaitForNextTickAsync(token)){
            try{
                using var scope=scopes.CreateScope();
                var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
                var cutoff=DateTime.UtcNow.AddMinutes(-minutes);
                var ids=await db.Requests.Where(r=>r.ServiceType=="Transaction" && r.Status=="Active" && r.DeliveredAt<=cutoff &&
                    r.DeliveryObjection==null && r.Visibility=="Visible" && r.DeletedAt==null).Select(r=>r.Id).ToListAsync(token);
                foreach(var id in ids){
                    await using var tx=await db.Database.BeginTransactionAsync(token);
                    var r=await DeliveryWorkflow.Eligible(db,id).SingleOrDefaultAsync(token);
                    if(r!=null && r.Status=="Active" && DeliveryWorkflow.Delivered(r) && r.DeliveredAt<=cutoff && r.DeliveryObjection==null){
                        await DeliveryWorkflow.Complete(db,r,"تأكد الاستلام تلقائياً واكتملت المعاملة");
                        await db.SaveChangesAsync(token);
                    }
                    await tx.CommitAsync(token);db.ChangeTracker.Clear();
                }
            }catch(OperationCanceledException) when(token.IsCancellationRequested){return;}
            catch(Exception e){log.LogError(e,"Transaction delivery confirmation failed");}
        }
    }
}
