using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

public sealed class WorkspaceReader(ApplicationDbContext db, Wakeel.Services.Payments.IPaymentProvider paymentProvider)
{
    public static string Code(string value) => value switch
    {
        "CarMarketing" => "car-marketing", "PropertyMarketing" => "property-marketing",
        "AwaitingPayment" => "awaiting-payment", "InProgress" => "in-progress", "BuyerFound" => "buyer-found",
        _ => value.ToLowerInvariant()
    };

    public async Task<object> LandingAsync(){
        var visible=db.Requests.AsNoTracking().Where(r=>r.Visibility=="Visible" && r.DeletedAt==null);
        var ratings=await db.Reviews.AsNoTracking().Where(v=>v.Visibility=="Visible" && v.Request.Visibility=="Visible" && v.Request.Status=="Completed" && v.Request.DeletedAt==null)
            .OrderByDescending(v=>v.CreatedAt).Take(4).Select(v=>new{request=v.RequestId.ToString(),v.RequestId,rating=v.Rating,title=v.Title,comment=v.Comment,date=v.CreatedAt,visibility="visible"}).ToListAsync();
        var ids=ratings.Select(v=>v.RequestId).ToArray();
        var requests=await visible.Where(r=>r.Status=="Published").OrderByDescending(r=>r.UpdatedAt).Take(4).Concat(visible.Where(r=>ids.Contains(r.Id)))
            .Select(r=>new {id=r.Id.ToString(),title=r.Title,type=Code(r.ServiceType),status=r.Status.ToLower(),city=r.ProvinceId,date=r.CreatedAt,updatedAt=r.UpdatedAt,visibility="visible",displayNumber=r.RequestNumber}).ToListAsync();
        return new{requests,reviews=ratings};
    }

    public async Task<object> ReadAsync(ClaimsPrincipal principal)
    {
        var uid = principal.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var me = await db.Users.AsNoTracking().SingleAsync(u => u.Id == uid);
        var admin = principal.IsInRole("Admin");
        var agent = principal.IsInRole("Agent");
        var role = Code(me.AccountType);
        var query = db.Requests.AsNoTracking().Where(r => r.DeletedAt == null);
        if (!admin) query = agent
            ? query.Where(r => r.Visibility == "Visible" && (r.Status == "Published" || r.Offers.Any(o => o.AgentUserId == uid)))
            : query.Where(r => r.ClientUserId == uid);
        var requests = await query.Include(r => r.Department).ThenInclude(d => d!.Ministry)
            .OrderByDescending(r => r.CreatedAt).ToListAsync();
        var ids = requests.Select(r => r.Id).ToArray();
        var offers = await db.Offers.AsNoTracking().Where(o => ids.Contains(o.RequestId) && (!agent || o.AgentUserId == uid)).ToListAsync();
        var offerIds = offers.Select(o => o.Id).ToArray();
        var coverage = (await db.Set<OfferProvince>().AsNoTracking().Where(x => offerIds.Contains(x.OfferId)).ToListAsync()).ToLookup(p => p.OfferId);
        var payments = await db.Payments.AsNoTracking().Include(p=>p.PaymentAttempts).Where(p => ids.Contains(p.RequestId) && (!agent || p.Offer.AgentUserId == uid)).ToListAsync();
        var flagged = admin ? (await db.AuditLogs.AsNoTracking().Where(l=>l.Action=="payment.review").Select(l=>l.RecordId).ToListAsync()).ToHashSet() : new HashSet<string>();
        var agentPaidSince=payments.Where(p=>p.Status=="Paid" && p.PaidAt.HasValue).GroupBy(p=>p.RequestId).ToDictionary(g=>g.Key,g=>g.Max(p=>p.PaidAt!.Value));
        var ownTransactions = requests.Where(r => admin || r.ClientUserId == uid ||
            offers.Any(o => o.RequestId == r.Id && o.Status == "Accepted" && o.AgentUserId == uid)).Select(r => r.Id).ToArray();
        var paidIds = payments.Where(p=>p.Status=="Paid" && offers.Any(o=>o.Id==p.OfferId && o.Status=="Accepted") && requests.Any(r=>r.Id==p.RequestId && r.Visibility=="Visible" && (r.Status=="Active" || r.Status=="Completed"))).Select(p=>p.RequestId).Intersect(ownTransactions).ToArray();
        var tickets = await db.SupportTickets.AsNoTracking().Where(t => admin || t.OwnerUserId == uid).OrderByDescending(t => t.UpdatedAt).ToListAsync();
        var ticketIds = tickets.Select(t => t.Id).ToArray();
        var messages = await db.Messages.AsNoTracking().Include(m=>m.MessageReads).Where(m =>
            (m.RequestId != null && (admin || paidIds.Contains(m.RequestId.Value)) && ids.Contains(m.RequestId.Value) && (admin || m.Kind != "AdminNote")) ||
            (m.SupportTicketId != null && ticketIds.Contains(m.SupportTicketId.Value))).OrderBy(m => m.Id).ToListAsync();
        if(agent)messages.RemoveAll(m=>m.RequestId is long id && agentPaidSince.TryGetValue(id,out var since) && m.CreatedAt<since);
        var relevantUsers = offers.Select(o=>o.AgentUserId).Concat(requests.Select(r=>r.ClientUserId))
            .Concat(messages.Where(m=>m.SenderUserId!=null).Select(m=>m.SenderUserId!)).Append(uid).Distinct().ToArray();
        var people = await db.Users.AsNoTracking().Where(u=>admin || relevantUsers.Contains(u.Id)).ToListAsync();
        var contacts = requests.Where(r => paidIds.Contains(r.Id)).Select(r=>r.ClientUserId)
            .Concat(offers.Where(o=>o.Status=="Accepted" && paidIds.Contains(o.RequestId)).Select(o=>o.AgentUserId)).Append(uid).ToHashSet();
        var services = (await db.AgentServices.AsNoTracking().Where(s => admin || s.UserId == uid).ToListAsync()).ToLookup(s=>s.UserId);
        object Person(ApplicationUser u) => new { id=u.Id, name=u.FullName, fullName=u.FullName, accountType=Code(u.AccountType), type=Code(u.AccountType),
            email=admin || u.Id==uid ? u.Email : null, phone=admin || contacts.Contains(u.Id) ? u.PhoneNumber : null,
            city=u.ProvinceId, bio=u.Bio, status=Code(u.AccountStatus), approval=u.AgentApprovalStatus?.ToLowerInvariant(),
            services=services[u.Id].Select(s=>Code(s.ServiceType)), date=u.CreatedAt, joined=u.CreatedAt };
        var files=await db.Attachments.AsNoTracking().Where(a=>ids.Contains(a.RequestId) && (a.Purpose!="ChatDocument" || admin || paidIds.Contains(a.RequestId))).OrderBy(a=>a.SortOrder).ToListAsync();
        if(agent)files.RemoveAll(f=>f.Purpose=="ChatDocument" && agentPaidSince.TryGetValue(f.RequestId,out var since) && f.CreatedAt<since);
        object Msg(Message m){
            var sender=people.FirstOrDefault(u=>u.Id==m.SenderUserId);
            return new { id=m.Id.ToString(), by=m.SenderUserId, role=sender?.AccountType.ToLowerInvariant(), name=sender?.FullName,
                document=files.FirstOrDefault(f=>f.MessageId==m.Id)?.Id.ToString(),text=m.Body, note=m.Kind=="StageNote"?m.Id.ToString():null, kind=m.Kind=="StageNote"?"note":Code(m.Kind), replyTo=m.ReplyToMessageId?.ToString(), date=m.CreatedAt, stage=m.TimelineStage?.ToLowerInvariant(),
                readBy=m.MessageReads.Where(x=>x.UserId==uid).ToDictionary(x=>role,x=>x.ReadAt) };
        }

        var buyers=await db.Buyers.AsNoTracking().Where(b=>ownTransactions.Contains(b.RequestId)).OrderBy(b=>b.Id).ToListAsync();
        if(agent)buyers.RemoveAll(b=>!agentPaidSince.TryGetValue(b.RequestId,out var since) || b.CreatedAt<since);
        var prefs=new { offers=me.NotifyOffers,requests=me.NotifyRequests,payments=me.NotifyPayments,support=me.NotifySupport };
        return new { uid,role,profiles=new Dictionary<string,object>{{role,Person(me)}},preferences=new Dictionary<string,object>{{role,prefs}},
            people=people.Select(Person),
            requests=requests.Select(r=>{
                var media=files.Where(a=>a.RequestId==r.Id && a.Purpose!="ChatDocument").Select(a=>new {data="/files/"+a.Id});
                var deliveryVisible=admin || r.ClientUserId==uid || paidIds.Contains(r.Id) && ownTransactions.Contains(r.Id);
                var chat=messages.Where(m=>m.RequestId==r.Id).ToList();
                return new { id=r.Id.ToString(), displayNumber=r.RequestNumber,owner=r.ClientUserId,type=Code(r.ServiceType),title=r.Title,
                    deliveredAt=deliveryVisible?r.DeliveredAt:null,deliveryNote=deliveryVisible?r.DeliveryNote:null,proofId=deliveryVisible?r.DeliveryProofId?.ToString():null,deliveryObjection=deliveryVisible?r.DeliveryObjection:null,description=r.Description, city=r.ProvinceId, ministryId=r.Department?.MinistryId,ministry=r.Department?.Ministry.Name,
                    departmentId=r.DepartmentId, department=r.Department?.Name,serviceId=r.CatalogueServiceId??"other",category=r.Department?.Ministry.Name??r.ServiceType,
                    priority=Code(r.Priority),budget=r.Budget??0,targetDays=r.TargetDays,deadline=r.Deadline,date=r.CreatedAt,updatedAt=r.UpdatedAt,
                    status=Code(r.Status),visibility=Code(r.Visibility),stage=r.ExecutionStage,selected=offers.FirstOrDefault(o=>o.RequestId==r.Id && o.Status=="Accepted")?.Id.ToString(),
                    payment=payments.OrderBy(p=>p.Id).LastOrDefault(p=>p.RequestId==r.Id && p.Status!="Cancelled")?.Id.ToString(),applicationUrl=r.ApplicationUrl,
                    sessionAt=offers.FirstOrDefault(o=>o.RequestId==r.Id && o.Status=="Accepted")?.SessionAt is DateTime sessionUtc ? new DateTimeOffset(DateTime.SpecifyKind(sessionUtc, DateTimeKind.Utc)) : (DateTimeOffset?)null, durationMinutes=r.DurationMinutes,
                    meeting=new { startedAt=r.MeetingStartedAt,endedAt=r.MeetingEndedAt },roomId=paidIds.Contains(r.Id)?r.MeetingRoomId:null,meetingStartedAt=r.MeetingStartedAt,meetingEndedAt=r.MeetingEndedAt,saleStage=r.SaleStage is null?null:Code(r.SaleStage),
                    car=new {make=r.CarMake,model=r.CarModel,year=r.CarYear,mileage=r.Mileage,fuel=r.Fuel,condition=r.ItemCondition,area=r.Area,askingPrice=r.AskingPrice,photos=media},
                    property=new {kind=r.PropertyKind,size=r.PropertySize,area=r.Area,condition=r.ItemCondition,askingPrice=r.AskingPrice,photos=media},
                    buyers=buyers.Where(b=>b.RequestId==r.Id).Select(b=>new {id=b.Id.ToString(),name=b.FullName,phone=b.PhoneNumber,area=b.Area,price=b.AgreedPrice,status=Code(b.Status)}),
                    documents=files.Where(a=>a.RequestId==r.Id && a.Purpose=="ChatDocument").Select(a=>new {id=a.Id.ToString(),name=a.OriginalFileName,type=a.ContentType,size=a.SizeBytes,url="/files/"+a.Id,by=a.UploadedByUserId,date=a.CreatedAt}),
                    messages=chat.Where(m=>m.Kind!="AdminNote").Select(Msg), updates=chat.Where(m=>m.Kind=="StageNote").Select(Msg),
                    adminNotes=chat.Where(m=>m.Kind=="AdminNote").Select(Msg),messageRead=new Dictionary<string,string?>{{role,chat.LastOrDefault(m=>m.MessageReads.Any(x=>x.UserId==uid))?.Id.ToString()}}
                };}),
            offers=offers.Select(o=>new {id=o.Id.ToString(),request=o.RequestId.ToString(),agent=o.AgentUserId,price=o.Price,officialFees=o.OfficialFees,days=o.Days,notes=o.Notes,status=Code(o.Status),date=o.CreatedAt,province=o.WorkProvinceId,provinces=coverage[o.Id].Select(x=>x.ProvinceId),sessionAt=o.SessionAt is DateTime offerUtc ? new DateTimeOffset(DateTime.SpecifyKind(offerUtc, DateTimeKind.Utc)) : (DateTimeOffset?)null}),
            payments=payments.Select(p=>new {needsDecision=admin && p.Status=="Paid" && p.EntitlementStatus=="Held" && (flagged.Contains(p.Id.ToString()) || requests.Any(r=>r.Id==p.RequestId && (r.Status=="Suspended" || r.Status=="Active" && r.DeliveryObjection!=null))), simulated=p.PaymentAttempts.Any(a=>a.ProviderName=="Simulated" && a.Status=="Paid"),refundReason=admin?p.RefundReason:null,p.RefundedAt,checkoutProvider=paymentProvider.Name,id=p.Id.ToString(),request=p.RequestId.ToString(),offer=p.OfferId.ToString(),amount=p.TotalAmount,agentAmount=p.AgentAmount,officialFees=p.OfficialFees,serviceFee=p.ServiceFee,currency=p.Currency,status=Code(p.Status),entitlement=Code(p.EntitlementStatus),date=p.CreatedAt,paidAt=p.PaidAt,receipt=p.ReceiptNumber,billReference=p.BillReference,settlementHold=p.SettlementHold,methodLabel=p.MethodLabel, attempts=p.PaymentAttempts.OrderByDescending(a=>a.Id).Select(a=>new {id=a.Id.ToString(),status=Code(a.Status),date=a.CreatedAt,finishedAt=a.FinishedAt,amount=a.TotalAmount,provider=a.ProviderName})}),
            notifications=await db.Notifications.AsNoTracking().Where(n=>n.RecipientUserId==uid).OrderByDescending(n=>n.Id).Select(n=>new {id=n.Id.ToString(),role,type=n.Type.ToLower(),title=n.Title,body=n.Body,request=n.RequestId.ToString(),ticket=n.SupportTicketId.ToString(),date=n.CreatedAt,read=n.ReadAt!=null,recipient=uid}).ToListAsync(),
            supportTickets=tickets.Select(t=>new {id=t.Id.ToString(),number=t.TicketNumber,owner=t.OwnerUserId,events=Array.Empty<object>(),subject=t.Subject,description=t.Description,request=t.RequestId?.ToString(),category=Code(t.Category),reason=Code(t.ReasonCode),status=Code(t.Status),priority=Code(t.Priority),date=t.CreatedAt,updatedAt=t.UpdatedAt,messages=messages.Where(m=>m.SupportTicketId==t.Id).Select(Msg)}),
            reviews=await db.Reviews.AsNoTracking().Where(r=>ids.Contains(r.RequestId) && (admin || r.Visibility=="Visible")).Select(r=>new {id=r.Id.ToString(),request=r.RequestId.ToString(),client=r.Request.ClientUserId,agent=r.Request.Offers.Where(o=>o.Status=="Accepted").Select(o=>o.AgentUserId).FirstOrDefault(),score=r.Rating,rating=r.Rating,title=r.Title,comment=r.Comment,visibility=r.Visibility.ToLower(),date=r.CreatedAt}).ToListAsync(),
            activity=admin ? await db.AuditLogs.AsNoTracking().OrderByDescending(a=>a.Id).Select(a=>new {id=a.Id.ToString(),actor=a.ActorUserId,action=a.Action,entity=a.EntityName,target=a.RecordId,reason=a.Reason,date=a.CreatedAt}).ToListAsync():[],
            categories=admin?await db.ServiceCategories.AsNoTracking().OrderBy(s=>s.SortOrder).Select(s=>new {id=s.Id.ToString(),name=s.Name,status=s.Status.ToLower(),order=s.SortOrder}).ToListAsync():[]
        };
    }
}
