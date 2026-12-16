using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

internal static class DaleelWorkflow
{
    internal const string Prefix = "daleel.";
    internal sealed record Entry(Guid? Room, DateTime? Appointment = null, DateTime? Previous = null,
        bool? ClientAttended = null, bool? AgentAttended = null);
    internal static readonly TimeSpan PresenceWindow = TimeSpan.FromSeconds(45);

    internal static bool CanConfirm(Request r, DateTime now) =>
        r.Status=="Active" && r.MeetingStartedAt.HasValue &&
        r.ClientJoinedAt<=now-PresenceWindow;

    internal static bool CanEditAppointment(Request r, string state, DateTime now) =>
        state is ("scheduled" or "waiting" or "no-show" or "interrupted") &&
        !(r.ClientJoinedAt>now-PresenceWindow) && !(r.AgentJoinedAt>now-PresenceWindow);

    internal static string State(Request r, DateTime? appointment, DateTime now)
    {
        if(r.Status!="Active" || appointment==null)return "inactive";
        if(now<appointment)return "scheduled";
        if(r.MeetingStartedAt==null)return now>=appointment.Value.AddMinutes(15)?"no-show":"waiting";
        var cutoff=now-PresenceWindow;
        var client=r.ClientJoinedAt>cutoff;
        var agent=r.AgentJoinedAt>cutoff;
        if(client && agent)return "live";
        var lastSeen=new[]{r.ClientJoinedAt,r.AgentJoinedAt}.Min()??r.MeetingStartedAt.Value;
        if(now>=lastSeen+PresenceWindow+TimeSpan.FromMinutes(10))return "interrupted";
        return !client && !agent?"confirming":"reconnecting";
    }

    internal static Entry? Read(AuditLog log)=>log.AfterJson==null?null:JsonSerializer.Deserialize<Entry>(log.AfterJson);
    internal static Task<List<AuditLog>> Events(ApplicationDbContext db,long id)=>
        db.AuditLogs.Where(a=>a.RecordId==id.ToString() && a.Action.StartsWith(Prefix))
            .OrderByDescending(a=>a.Id).ToListAsync();

    internal static void Record(ApplicationDbContext db,Request r,string action,string? actor,string reason,Entry entry)=>
        db.AuditLogs.Add(new AuditLog{ActorUserId=actor,Action=Prefix+action,EntityName="request",
            RecordId=r.Id.ToString(),Reason=reason,AfterJson=JsonSerializer.Serialize(entry)});

    internal static async Task Notify(ApplicationDbContext db,Request r,string title,bool admins=false)
    {
        await DeliveryWorkflow.NotifyParties(db,r,title);
        if(!admins)return;
        var ids=await db.Users.Where(u=>u.AccountType=="Admin" && u.AccountStatus=="Active").Select(u=>u.Id).ToListAsync();
        foreach(var id in ids)DeliveryWorkflow.Notice(db,r,id,title);
    }

    internal static void Reschedule(ApplicationDbContext db,Request r,Offer offer,DateTime appointment,string actor,string reason,DateTime now)
    {
        var previous=offer.SessionAt;
        var clientAttended=r.ClientJoinedAt.HasValue;
        var agentAttended=r.AgentJoinedAt.HasValue;
        r.MeetingRoomId=Guid.NewGuid();
        r.ClientJoinedAt=r.AgentJoinedAt=r.MeetingStartedAt=r.MeetingEndedAt=r.SessionReminderSentAt=null;
        r.ExecutionStage=1;r.UpdatedAt=now;
        offer.SessionAt=appointment;offer.UpdatedAt=now;
        Record(db,r,"rescheduled",actor,reason,new Entry(r.MeetingRoomId,appointment,previous,clientAttended,agentAttended));
    }
}
