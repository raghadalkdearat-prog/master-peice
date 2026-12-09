using System.Data;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

namespace Wakeel.Controllers;

[Authorize,AutoValidateAntiforgeryToken,Route("workflow")]
public class WorkspaceController(ApplicationDbContext db,UserManager<ApplicationUser> users) : Controller
{
    string Uid=>User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    IActionResult Fail(string message)=>BadRequest(new {ok=false,error=message});
    IActionResult Saved()=>Json(new {ok=true});
    public record ProfileData(string FullName,string Email,string Phone,string? City,string? Bio,string[]? Services);
    [HttpPost("profile")]
    public async Task<IActionResult> Profile([FromBody] ProfileData? input){
        if(!ModelState.IsValid || input==null || input.FullName.Trim().Length is <2 or >90 || input.Email.Length>256 ||
           !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(input.Email) ||
           !System.Text.RegularExpressions.Regex.IsMatch(input.Phone,"^07[789][0-9]{7}$") || input.Bio?.Length>1000 ||
           (!string.IsNullOrEmpty(input.City)&&!await db.Provinces.AnyAsync(p=>p.Id==input.City)))return Fail("تحقق من بيانات الملف الشخصي.");
        await using var tx=await db.Database.BeginTransactionAsync();
        var me=await users.GetUserAsync(User);if(me==null)return Unauthorized();
        if(User.IsInRole("Agent")){
            var services=(input.Services??[]).Select(s=>s switch {"تخليص معاملات"=>"Transaction","تسويق سيارة"=>"CarMarketing","تسويق عقار"=>"PropertyMarketing","دليلك"=>"Daleel",_=>null}).Distinct().ToArray();
            if(services.Length==0 || services.Contains(null))return Fail("اختر خدمات صحيحة.");
            await db.AgentServices.Where(s=>s.UserId==Uid).ExecuteDeleteAsync();
            db.AddRange(services.Select(s=>new AgentService {UserId=Uid,ServiceType=s!}));
        }
        me.FullName=input.FullName.Trim();me.PhoneNumber=input.Phone;me.ProvinceId=string.IsNullOrEmpty(input.City)?null:input.City;me.Bio=input.Bio;me.UpdatedAt=DateTime.UtcNow;
        if(me.Email!=input.Email.Trim()){me.Email=input.Email.Trim();me.UserName=me.Email;me.EmailConfirmed=false;}
        if(!(await users.UpdateAsync(me)).Succeeded)return Fail("تعذر تحديث الحساب. تحقق من البريد الإلكتروني.");
        await tx.CommitAsync();return Saved();
    }

    [HttpPost("preferences")]
    public async Task<IActionResult> Preferences([FromBody] Dictionary<string,bool> prefs){
        var me=await users.GetUserAsync(User);if(me==null)return Unauthorized();
        me.NotifyOffers=prefs.GetValueOrDefault("offers",me.NotifyOffers);me.NotifyRequests=prefs.GetValueOrDefault("requests",me.NotifyRequests);
        me.NotifyPayments=prefs.GetValueOrDefault("payments",me.NotifyPayments);me.NotifySupport=prefs.GetValueOrDefault("support",me.NotifySupport);
        me.UpdatedAt=DateTime.UtcNow;await db.SaveChangesAsync();return Saved();
    }

    public record TicketData(string Category,string Reason,string? Request,string Description);
    [HttpPost("tickets")]
    public async Task<IActionResult> OpenTicket([FromBody] TicketData? input){
        if(input==null || !ModelState.IsValid || input.Description.Trim().Length is <20 or >2000)return Fail("اكتب وصفاً من 20 إلى 2000 حرف.");
        string[] codes=input.Category switch {"requests"=>["delay","progress","agent","documents"],"payments"=>["failed","duplicate","receipt","amount"],"technical"=>["page","form","account","notification"],"other"=>["general","suggestion","other"],_=>[]};
        if(!codes.Contains(input.Reason))return Fail("تحقق من التصنيف والسبب.");
        long? id=null;
        if(!string.IsNullOrEmpty(input.Request) && input.Request!="none"){
            if(!long.TryParse(input.Request,out var key) || !await db.Requests.AnyAsync(r=>r.Id==key && (r.ClientUserId==Uid || r.Offers.Any(o=>o.AgentUserId==Uid))))return Forbid();
            id=key;
        }
        if(id==null && input.Category is ("requests" or "payments"))return Fail("اختر المعاملة المرتبطة بالتذكرة.");
        static string Cap(string value)=>char.ToUpperInvariant(value[0])+value[1..];
        var ticket=new SupportTicket {TicketNumber="T-"+Guid.NewGuid().ToString("N"),OwnerUserId=Uid,RequestId=id,Category=Cap(input.Category),ReasonCode=Cap(input.Reason),
            Description=input.Description.Trim(),Subject=new string(input.Description.Trim().Take(80).ToArray()),Priority="Normal",Status="Open"};
        db.Add(ticket);await db.SaveChangesAsync();return Json(new {ok=true,value=new{id=ticket.Id.ToString()}});
    }
    public record TextInput(string? Text,string? ReplyTo);
    [HttpPost("tickets/{id:long}/{operation}")]
    public async Task<IActionResult> Ticket(long id,string operation,[FromBody] TextInput input){
        var t=await db.SupportTickets.SingleOrDefaultAsync(t=>t.Id==id && (User.IsInRole("Admin")||t.OwnerUserId==Uid));
        if(t==null || t.Status=="Closed")return Fail("التذكرة غير متاحة.");
        if(operation=="close")t.Status="Closed";
        else if(operation=="reply" && t.Status!="Resolved" && input.Text?.Trim().Length is >=2 and <=2000)
            db.Add(new Message{SupportTicketId=id,SenderUserId=Uid,Kind="Message",Body=input.Text.Trim()});
        else return Fail("تحقق من حالة التذكرة ونص الرسالة.");
        t.UpdatedAt=DateTime.UtcNow;await db.SaveChangesAsync();return Saved();
    }

    [HttpPost("requests/{id:long}/messages")]
    public async Task<IActionResult> Message(long id,[FromBody] TextInput input){
        if(input.Text?.Trim().Length is not (>=1 and <=2000))return Fail("تحقق من نص الرسالة.");
        var payment=await db.Payments.Include(p=>p.Offer).Include(p=>p.Request).SingleOrDefaultAsync(p=>p.RequestId==id && p.Status=="Paid" && p.Offer.Status=="Accepted" &&
            p.Request.Visibility=="Visible" && p.Request.DeletedAt==null && (p.Request.Status=="Active"||p.Request.Status=="Completed") && (p.Offer.AgentUserId==Uid || p.Request.ClientUserId==Uid));
        if(payment==null)return Forbid();
        long? reply=null;if(!string.IsNullOrEmpty(input.ReplyTo)){
            if(!long.TryParse(input.ReplyTo,out var key)||!await db.Messages.AnyAsync(m=>m.Id==key && m.RequestId==id && m.Kind=="StageNote"))return Fail("الملاحظة غير متاحة.");reply=key;
        }
        await using var tx=await db.Database.BeginTransactionAsync();
        var message=new Message{RequestId=id,SenderUserId=Uid,Body=input.Text.Trim(),Kind="Message",ReplyToMessageId=reply};db.Add(message);await db.SaveChangesAsync();
        var recipient=payment.Request.ClientUserId==Uid?payment.Offer.AgentUserId:payment.Request.ClientUserId;
        db.Add(new Notification{RequestId=id,CreatedByUserId=Uid,RecipientUserId=recipient,Type="Message",MessageId=message.Id,Title="رسالة جديدة",Body=payment.Request.Title});
        await db.SaveChangesAsync();await tx.CommitAsync();return Saved();
    }

    [HttpPost("requests/{id:long}/read")]
    public async Task<IActionResult> Read(long id,[FromBody] long[] ids){
        if(!await db.Payments.AnyAsync(p=>p.RequestId==id && p.Status=="Paid" && p.Offer.Status=="Accepted" && p.Request.DeletedAt==null && p.Request.Visibility=="Visible" && (p.Request.Status=="Active" || p.Request.Status=="Completed") && (p.Request.ClientUserId==Uid || p.Offer.AgentUserId==Uid)))return Forbid();
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var unread=await db.Messages.Where(m=>m.RequestId==id && m.Kind!="AdminNote" && ids.Contains(m.Id) && !m.MessageReads.Any(r=>r.UserId==Uid)).Select(m=>m.Id).ToListAsync();
        db.AddRange(unread.Select(key=>new MessageRead{UserId=Uid,MessageId=key,ReadAt=DateTime.UtcNow}));
        await db.Notifications.Where(n=>n.RequestId==id&&n.RecipientUserId==Uid&&n.Type=="Message"&&n.ReadAt==null && n.MessageId.HasValue && ids.Contains(n.MessageId.Value)).ExecuteUpdateAsync(u=>u.SetProperty(n=>n.ReadAt,DateTime.UtcNow));
        await db.SaveChangesAsync();await tx.CommitAsync();return Saved();
    }

    public record ReviewData(byte Score,string Title,string Comment);
    [Authorize(Roles="Client"),HttpPost("requests/{id:long}/review")]
    public async Task<IActionResult> Review(long id,[FromBody] ReviewData? input){
        if(input==null || !ModelState.IsValid || input.Score is <1 or >5 || input.Title.Trim().Length is <3 or >90 || input.Comment.Trim().Length is <15 or >1000)return Fail("تحقق من التقييم والعنوان والتعليق.");
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        if(!await db.Requests.AnyAsync(r=>r.Id==id && r.ClientUserId==Uid && r.Status=="Completed" && r.Review==null))return Fail("التقييم متاح مرة واحدة للمعاملة المكتملة.");
        var agent=await db.Offers.Where(o=>o.RequestId==id && o.Status=="Accepted").Select(o=>o.AgentUserId).SingleAsync();
        db.Add(new Notification{RecipientUserId=agent,RequestId=id,Type="Request",Title="وصل تقييم العميل",Body=input.Title.Trim()});
        db.Add(new Review{RequestId=id,Rating=input.Score,Title=input.Title.Trim(),Comment=input.Comment.Trim(),Visibility="Visible"});
        await db.SaveChangesAsync();await tx.CommitAsync();return Saved();
    }

    public record NoticeChanges(long[] Read,long[] Remove);
    [HttpPost("notifications")]
    public async Task<IActionResult> Notices([FromBody] NoticeChanges input){
        var own=db.Notifications.Where(n=>n.RecipientUserId==Uid);
        await using var tx=await db.Database.BeginTransactionAsync();
        await own.Where(n=>input.Remove.Contains(n.Id)).ExecuteDeleteAsync();
        await own.Where(n=>input.Read.Contains(n.Id)&&n.ReadAt==null).ExecuteUpdateAsync(u=>u.SetProperty(n=>n.ReadAt,DateTime.UtcNow));
        await tx.CommitAsync();return Saved();
    }
}
