using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;
namespace Wakeel.Services.Payments;

internal static class PaymentReview
{
    internal static void Notify(ApplicationDbContext db,Payment p,string recipient,string title)=>
        db.Notifications.Add(new Notification{RecipientUserId=recipient,RequestId=p.RequestId,Type="Payment",Title=title,Body=p.Request.Title});

    internal static async Task Flag(ApplicationDbContext db,Payment p){
        var key=p.Id.ToString();
        if(await db.AuditLogs.AnyAsync(l=>l.Action=="payment.review" && l.RecordId==key))return;
        db.AuditLogs.Add(new AuditLog{Action="payment.review",EntityName="Payment",RecordId=key,Reason="تحتاج الدفعة إلى قرار بشأن الاسترداد"});
        Notify(db,p,p.Request.ClientUserId,"تحتاج الدفعة إلى مراجعة الإدارة للاسترداد");
        foreach(var admin in await db.Users.Where(u=>u.AccountType=="Admin" && u.AccountStatus=="Active").Select(u=>u.Id).ToListAsync())
            Notify(db,p,admin,"دفعة تحتاج قراراً بشأن الاسترداد");
    }
}
