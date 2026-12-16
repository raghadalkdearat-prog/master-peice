using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;
using Wakeel.Data;

namespace Wakeel.Controllers;

public sealed partial class WorkflowController
{
    IQueryable<Request> Participants(long id)=>db.Requests.Where(r=>r.Id==id && r.DeletedAt==null && r.Visibility=="Visible" &&
        r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" && (p.Offer.AgentUserId==Uid || r.ClientUserId==Uid)));

    [Authorize(Roles="Client"),HttpPost("requests/{id:long}/delete")]
    public async Task<IActionResult> DeleteRequest(long id){
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await db.Requests.SingleOrDefaultAsync(r=>r.Id==id && r.ClientUserId==Uid && r.DeletedAt==null && r.Visibility=="Visible" &&
            (r.Status=="Draft"||r.Status=="Published"||r.Status=="AwaitingPayment") && !r.Payments.Any(p=>p.Status=="Paid" || p.Status=="Processing" || p.Status=="Refunded"));
        if(r==null)return Invalid("الإلغاء غير متاح أثناء معالجة الدفع أو بعد تأكيده.");
        var draft=r.Status=="Draft";
        r.Status="Cancelled";r.UpdatedAt=DateTime.UtcNow;
        if(draft){r.Visibility="Hidden";r.DeletedAt=r.UpdatedAt;}
        else{
            var agents=await db.Offers.Where(o=>o.RequestId==id).Select(o=>o.AgentUserId).Distinct().ToListAsync();
            foreach(var recipient in agents.Append(Uid).Distinct())
                DeliveryWorkflow.Notice(db,r,recipient,"ألغى العميل المعاملة قبل الدفع");
            db.AuditLogs.Add(new AuditLog{ActorUserId=Uid,Action=CancellationWorkflow.BeforePayment,
                EntityName="request",RecordId=id.ToString(),Reason="ألغى العميل المعاملة قبل الدفع."});
        }
        await db.Offers.Where(o=>o.RequestId==id && (o.Status=="Pending"||o.Status=="Accepted")).ExecuteUpdateAsync(u=>u.SetProperty(o=>o.Status,"Cancelled"));
        await db.Payments.Where(p=>p.RequestId==id && p.Status=="Pending").ExecuteUpdateAsync(u=>u.SetProperty(p=>p.Status,"Cancelled").SetProperty(p=>p.EntitlementStatus,"Cancelled"));
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }
    [Authorize(Roles="Client"),HttpPost("requests/{id:long}/cancellation")]
    public async Task<IActionResult> RequestCancellation(long id,[FromBody] ReceiptInput? input){
        var reason=input?.Reason?.Trim();
        if(reason?.Length is not (>=5 and <=500))return Invalid("اكتب سبب الإلغاء من 5 إلى 500 حرف.");
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync(r=>r.ClientUserId==Uid && r.DeletedAt==null &&
            r.Visibility=="Visible" && r.Status=="Active" && r.DeliveredAt==null && r.DeliveryObjection==null &&
            r.MeetingStartedAt==null && r.ClientJoinedAt==null && r.AgentJoinedAt==null &&
            r.Payments.Any(p=>p.Status=="Paid" && p.EntitlementStatus=="Held" && p.Offer.Status=="Accepted"));
        if(r==null)return Invalid("طلب الإلغاء متاح للمعاملات المدفوعة قبل التسليم.");
        if(await CancellationWorkflow.Pending(db,id)!=null)return Invalid("طلب الإلغاء قيد المراجعة بالفعل.");
        db.AuditLogs.Add(new AuditLog{ActorUserId=Uid,Action=CancellationWorkflow.Requested,
            EntityName="request",RecordId=id.ToString(),Reason=reason});
        var admins=await db.Users.Where(u=>u.AccountType=="Admin" && u.AccountStatus=="Active").Select(u=>u.Id).ToListAsync();
        foreach(var admin in admins)DeliveryWorkflow.Notice(db,r,admin,"طلب إلغاء معاملة مدفوعة");
        await DeliveryWorkflow.NotifyParties(db,r,"طلب إلغاء المعاملة قيد المراجعة",reason);
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    public record StageData(byte Stage,string? Text);
    [Authorize(Roles="Agent"),HttpPost("requests/{id:long}/progress")]
    public async Task<IActionResult> Progress(long id,[FromBody] StageData input){
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await Participants(id).SingleOrDefaultAsync(r=>r.Status=="Active" && r.ServiceType!="Daleel");
        if(r==null || input.Stage>3 || input.Stage<r.ExecutionStage || input.Text?.Trim().Length>2000 || (r.ServiceType!="Transaction" && input.Stage!=r.ExecutionStage))return Invalid("المرحلة غير متاحة.");
        if(await CancellationWorkflow.Pending(db,id)!=null)return Invalid("طلب الإلغاء قيد المراجعة.");
        var changed=input.Stage!=r.ExecutionStage;
        if(r.ServiceType=="Transaction"){
            if(r.DeliveredAt.HasValue)return Invalid("سُجل التسليم مسبقاً.");
            if(input.Stage>r.ExecutionStage+1)return Invalid("أكمل مراحل التخليص بالترتيب.");
            if(input.Stage==3){
                r.DeliveredAt=DateTime.UtcNow;
                r.DeliveryNote=null;
                Notify(r.ClientUserId,id,"Request","تم تسليم المعاملة وهي بانتظار تأكيدك",r.Title);
            }else if(changed)Notify(r.ClientUserId,id,"Request",input.Stage==1?"بدأ تنفيذ المعاملة":"انتقلت المعاملة إلى متابعة الإجراءات",r.Title);
        }
        r.ExecutionStage=input.Stage;r.UpdatedAt=DateTime.UtcNow;
        if(!string.IsNullOrWhiteSpace(input.Text)){
            var note=new Message{RequestId=id,SenderUserId=Uid,Kind=input.Stage==3?"Message":"StageNote",Body=input.Text.Trim(),TimelineStage=input.Stage==3?null:input.Stage==2?"Followup":"Start"};db.Add(note);await db.SaveChangesAsync();
            Notify(r.ClientUserId,id,"Message",input.Stage==3?"رسالة جديدة":"ملاحظة على المعاملة",r.Title,note.Id);
        }
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    public record ReceiptInput(string? Reason);
    [Authorize(Roles="Client"),HttpPost("requests/{id:long}/delivery/{operation}")]
    public async Task<IActionResult> Receipt(long id,string operation,[FromBody] ReceiptInput input){
        await using var tx=await db.Database.BeginTransactionAsync();
        var r=await DeliveryWorkflow.Eligible(db,id).SingleOrDefaultAsync(r=>r.ClientUserId==Uid);
        if(r==null)return NotFound();
        if(!DeliveryWorkflow.Delivered(r))return Invalid("لم يُسجّل تسليم المعاملة بعد.");
        if(operation=="confirm" && r.Status=="Completed")return Json(new{ok=true});
        if(r.Status!="Active")return Invalid("المعاملة غير متاحة للتأكيد.");
        if(operation=="confirm" && r.DeliveryObjection==null)await DeliveryWorkflow.Complete(db,r,"أكد العميل الاستلام واكتملت المعاملة");
        else if(operation=="object"){
            var reason=input.Reason?.Trim();
            if(string.IsNullOrEmpty(reason) || reason.Length>2000)return Invalid("أدخل سبب الاعتراض حتى 2000 حرف.");
            if(r.DeliveryObjection!=null)return Json(new{ok=true});
            r.DeliveryObjection=reason;r.UpdatedAt=DateTime.UtcNow;
            var agent=await db.Offers.Where(o=>o.RequestId==id && o.Status=="Accepted").Select(o=>o.AgentUserId).SingleAsync();
            var admins=await db.Users.Where(u=>u.AccountType=="Admin" && u.AccountStatus=="Active").Select(u=>u.Id).ToListAsync();
            foreach(var uid in admins.Append(agent).Distinct())DeliveryWorkflow.Notice(db,r,uid,"اعتراض على تسليم المعاملة");
        }else return Invalid("الإجراء غير متاح.");
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    [Authorize(Roles="Agent"),HttpPost("requests/{id:long}/delivery/reply")]
    public async Task<IActionResult> ReplyToObjection(long id,[FromBody] ReceiptInput? input){
        var reply=input?.Reason?.Trim();
        if(reply?.Length is not (>=1 and <=500))return Invalid("أدخل رداً حتى 500 حرف.");
        await using var tx=await db.Database.BeginTransactionAsync();
        var r=await DeliveryWorkflow.Eligible(db,id).SingleOrDefaultAsync(r=>r.Status=="Active" &&
            r.DeliveryObjection!=null && r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" && p.Offer.AgentUserId==Uid));
        if(r==null || !DeliveryWorkflow.Delivered(r))return Invalid("الاعتراض غير متاح للرد.");
        db.AuditLogs.Add(new AuditLog{ActorUserId=Uid,Action="delivery.reply",EntityName="request",RecordId=id.ToString(),Reason=reply});
        DeliveryWorkflow.Notice(db,r,r.ClientUserId,"ردّ الوكيل على اعتراض التسليم");
        var admins=await db.Users.Where(u=>u.AccountType=="Admin" && u.AccountStatus=="Active").Select(u=>u.Id).ToListAsync();
        foreach(var admin in admins)DeliveryWorkflow.Notice(db,r,admin,"ردّ الوكيل على اعتراض التسليم");
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    public record BuyerInput(string? Name,string? Phone,string? Area,bool ConfirmPrice,bool Confirm);
    [HttpPost("requests/{id:long}/buyer/{operation}")]
    public async Task<IActionResult> BuyerAction(long id,string operation,[FromBody] BuyerInput input){
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await Participants(id).Include(r=>r.Buyers).SingleOrDefaultAsync(r=>r.Status=="Active" && (r.ServiceType=="CarMarketing"||r.ServiceType=="PropertyMarketing"));
        if(r==null)return Forbid();
        if(await CancellationWorkflow.Pending(db,id)!=null)return Invalid("طلب الإلغاء قيد المراجعة.");
        if(operation=="found" && User.IsInRole("Agent") && r.SaleStage=="Searching"){
            if(!input.ConfirmPrice || r.AskingPrice==null || input.Name?.Trim().Length is not (>=2 and <=90) || input.Area?.Trim().Length is not (>=2 and <=100) ||
                !System.Text.RegularExpressions.Regex.IsMatch(input.Phone??"","^07[789][0-9]{7}$"))return Invalid("تحقق من بيانات المشتري والموافقة على السعر.");
            db.Add(new Buyer{RequestId=id,FullName=input.Name.Trim(),PhoneNumber=input.Phone!,Area=input.Area.Trim(),Status="Pending",AgreedPrice=r.AskingPrice.Value});
            r.SaleStage="BuyerFound";r.ExecutionStage=2;Notify(r.ClientUserId,id,"Request","تم العثور على مشترٍ",r.Title);
        }else if(r.ClientUserId==Uid && r.SaleStage=="BuyerFound" && (operation=="retry" || operation=="sold" && input.Confirm)){
            var buyer=r.Buyers.SingleOrDefault(b=>b.Status=="Pending");if(buyer==null)return Invalid("المشتري غير متاح.");
            buyer.DecidedAt=DateTime.UtcNow;buyer.Status=operation=="sold"?"Sold":"Declined";r.SaleStage=operation=="sold"?"Sold":"Searching";
            if(operation=="sold"){r.ExecutionStage=3;r.Status="Completed";r.CompletedAt=buyer.DecidedAt;await DeliveryWorkflow.NotifyParties(db,r,"اكتملت معاملة التسويق");}else r.ExecutionStage=1;
        }else return Invalid("الإجراء غير متاح لهذه المرحلة.");
        r.UpdatedAt=DateTime.UtcNow;await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    public record DocumentData(string Name,string Data);
    [HttpPost("requests/{id:long}/documents"),RequestSizeLimit(4200000)]
    public async Task<IActionResult> Documents(long id,[FromBody] DocumentData[] files){
        if(!ModelState.IsValid || files.Length is 0 or >6)return Invalid("اختر من ملف واحد إلى ستة ملفات.");
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await Participants(id).Include(r=>r.Offers).SingleOrDefaultAsync(r=>r.Status=="Active" || r.Status=="Completed");
        if(r==null)return Forbid();
        var written=new List<string>();var committed=false;
        try{
            foreach(var file in files){
                if(file.Name.Length is 0 or >180 || Path.GetFileName(file.Name)!=file.Name || file.Name.Any(char.IsControl))return Invalid("اسم الملف غير مقبول.");
                var comma=file.Data.IndexOf(',');if(comma<0||file.Data.Length>670000)return Invalid("حجم الملف غير مقبول.");
                var mime=file.Data[..comma] switch {"data:application/pdf;base64"=>"application/pdf","data:image/png;base64"=>"image/png","data:image/webp;base64"=>"image/webp","data:image/jpeg;base64"=>"image/jpeg",_=>null};
                if(mime==null)return Invalid("نوع الملف غير مقبول.");
                byte[] bytes;try{bytes=Convert.FromBase64String(file.Data[(comma+1)..]);}catch(FormatException){return Invalid("بيانات الملف غير صالحة.");}
                if(bytes.Length is 0 or >500000 || !(mime=="application/pdf"?bytes.AsSpan().StartsWith("%PDF-"u8):ValidImage(bytes,mime)))return Invalid("نوع الملف أو حجمه غير صحيح.");
                var message=new Message{SenderUserId=Uid,RequestId=id,Kind="Attachment",Body="ملف مرفق: "+file.Name};db.Add(message);await db.SaveChangesAsync();
                Directory.CreateDirectory(MediaRoot);var key=Guid.NewGuid().ToString("N");var path=Path.Combine(MediaRoot,key);written.Add(path);await System.IO.File.WriteAllBytesAsync(path,bytes);
                db.Add(new Attachment{RequestId=id,MessageId=message.Id,UploadedByUserId=Uid,OriginalFileName=file.Name,ContentType=mime,SizeBytes=bytes.Length,StoragePath=key,Purpose="ChatDocument"});
                Notify(r.ClientUserId==Uid?r.Offers.Single(o=>o.Status=="Accepted").AgentUserId:r.ClientUserId,id,"Message","مستند جديد",r.Title,message.Id);
            }

            await db.SaveChangesAsync();await tx.CommitAsync();committed=true;
        }finally{if(!committed)foreach(var f in written)System.IO.File.Delete(f);}
        return Json(new{ok=true});
    }
}
