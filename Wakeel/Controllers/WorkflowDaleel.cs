using System.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;

namespace Wakeel.Controllers;

public sealed partial class WorkflowController
{
    public sealed record MeetingInput(Guid? Room);
    public sealed record SessionEdit(Guid? Room, DateTimeOffset? SessionAt);

    [Authorize(Roles="Agent"), HttpPost("requests/{id:long}/offer/session")]
    public async Task<IActionResult> EditSession(long id,[FromBody] SessionEdit? input)
    {
        var appointment=input?.SessionAt?.UtcDateTime;
        if(!ModelState.IsValid || input?.Room==null || appointment==null)
            return Invalid("تحقق من موعد الجلسة وحدّث الصفحة.");
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        if(!await db.Users.AnyAsync(u=>u.Id==Uid && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved"))
            return Forbid();
        var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync(r=>r.ServiceType=="Daleel" &&
            r.Status=="Active" && r.Visibility=="Visible" && r.DeletedAt==null);
        if(r==null)return Invalid("تعديل الموعد غير متاح لهذا الطلب.");
        var offer=await db.Offers.SingleOrDefaultAsync(o=>o.RequestId==id && o.AgentUserId==Uid &&
            o.Status=="Accepted" && db.Payments.Any(p=>p.OfferId==o.Id && p.Status=="Paid" && p.EntitlementStatus=="Held"));
        if(offer==null)return Forbid();
        if(input.Room!=r.MeetingRoomId || await CancellationWorkflow.Pending(db,id)!=null)
            return Invalid("تغيّرت حالة الحجز. حدّث الصفحة قبل تعديل الموعد.");
        var now=DateTime.UtcNow;
        if(!DaleelWorkflow.CanEditAppointment(r,DaleelWorkflow.State(r,offer.SessionAt,now),now))
            return Invalid("تعديل الموعد غير متاح أثناء الجلسة أو خلال مهلة العودة إليها.");
        if(appointment<=now || (r.Deadline.HasValue && DateOnly.FromDateTime(appointment.Value.AddHours(3))>r.Deadline))
            return Invalid("اختر موعد جلسة لاحقاً للوقت الحالي وضمن مهلة الطلب بتوقيت الأردن.");
        if(appointment==offer.SessionAt)return Invalid("اختر موعدًا مختلفًا عن الموعد الحالي.");
        DaleelWorkflow.Reschedule(db,r,offer,appointment.Value,Uid,"عدّل الوكيل موعد الجلسة من العرض",now);
        await DaleelWorkflow.Notify(db,r,"تم تعديل موعد جلسة دليلك",admins:true);
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    [HttpPost("requests/{id:long}/meeting/{operation}")]
    public async Task<IActionResult> Meeting(long id,string operation,[FromBody] MeetingInput? input)
    {
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var r=await DeliveryWorkflow.Locked(db,id).SingleOrDefaultAsync(r=>r.ServiceType=="Daleel" &&
            r.Status=="Active" && r.Visibility=="Visible" && r.DeletedAt==null &&
            r.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" &&
                (r.ClientUserId==Uid || p.Offer.AgentUserId==Uid)));
        if(r==null)return Forbid();
        if(await CancellationWorkflow.Pending(db,id)!=null)return Invalid("طلب الإلغاء قيد المراجعة.");
        if(!ModelState.IsValid || input?.Room==null || input.Room!=r.MeetingRoomId)
            return Invalid("تحقق من بيانات الجلسة وحدّث الصفحة إذا تغيّر الموعد.");
        var offer=await db.Offers.SingleAsync(o=>o.RequestId==id && o.Status=="Accepted");
        var now=DateTime.UtcNow;
        var state=DaleelWorkflow.State(r,offer.SessionAt,now);
        var client=r.ClientUserId==Uid;
        if(operation is "joined" or "heartbeat" or "ended"){
            if(state is "inactive" or "scheduled" || (operation!="ended" && state is ("no-show" or "interrupted")))
                return Invalid("الانضمام غير متاح لهذا الموعد.");
            var seen=client?r.ClientJoinedAt:r.AgentJoinedAt;
            if(operation=="heartbeat" && !(seen>now-DaleelWorkflow.PresenceWindow))
                return Invalid("انقطع الاتصال. أعد الانضمام للجلسة.");
            if(operation!="ended" || seen>now-DaleelWorkflow.PresenceWindow){
                var timestamp=operation=="ended"?now-DaleelWorkflow.PresenceWindow:now;
                if(client)r.ClientJoinedAt=timestamp;else r.AgentJoinedAt=timestamp;
            }
            if(r.MeetingStartedAt==null && r.ClientJoinedAt>now-DaleelWorkflow.PresenceWindow &&
                r.AgentJoinedAt>now-DaleelWorkflow.PresenceWindow){
                r.MeetingStartedAt=now;r.ExecutionStage=2;
            }
        }else if(operation=="confirm"){
            if(!client || !DaleelWorkflow.CanConfirm(r,now))
                return Invalid("تأكيد الانتهاء متاح للعميل بعد مغادرته الجلسة.");
            r.MeetingEndedAt=now;
            r.ExecutionStage=3;
            await DeliveryWorkflow.Complete(db,r,"أكد العميل انتهاء جلسة دليلك");
        }else return BadRequest();
        if(operation!="heartbeat")r.UpdatedAt=now;
        await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }
}
