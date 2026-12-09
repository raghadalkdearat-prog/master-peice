using System.Data;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Models;

namespace Wakeel.Controllers;

[Authorize, AutoValidateAntiforgeryToken, Route("workflow"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed partial class WorkflowController(ApplicationDbContext db, WorkspaceReader reader, IWebHostEnvironment environment) : Controller
{
    string Uid => User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    string MediaRoot => Path.Combine(environment.ContentRootPath, "App_Data", "uploads");
    IActionResult Invalid(string message) => BadRequest(new { ok = false, error = message });
    [HttpGet("state")]
    public async Task<IActionResult> State() => Json(await reader.ReadAsync(User));

    public sealed record OfferInput(decimal Price, short Days, string? Notes, string[]? Provinces, DateTimeOffset? SessionAt, decimal? OfficialFees);

    [Authorize(Roles="Agent"), HttpPost("requests/{id:long}/offer")]
    public async Task<IActionResult> Submit(long id, [FromBody] OfferInput? input)
    {
        if (!ModelState.IsValid || input == null || input.Price is <1 or >100000 || input.Days is <1 or >365 ||
            input.Notes?.Trim().Length is not (>=10 and <=1500)) return Invalid("تحقق من السعر والمدة ووصف العرض.");
        await using var tx = await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        if (!await db.Users.AnyAsync(x=>x.Id==Uid && x.AccountStatus=="Active" && x.AgentApprovalStatus=="Approved")) return Forbid();
        var request = await db.Requests.SingleOrDefaultAsync(x=>x.Id==id && x.Status=="Published" && x.Visibility=="Visible" && x.DeletedAt==null);
        if (request==null) return Invalid("الطلب غير متاح.");
        if (request.ServiceType == "Transaction" && (input.OfficialFees is null or <0 or >100000 || decimal.Round(input.OfficialFees.Value, 3) != input.OfficialFees.Value || decimal.Round(input.Price, 3) != input.Price))
            return Invalid("أدخل الرسوم الرسمية والأتعاب بالدينار حتى ثلاث خانات عشرية. أدخل صفرًا إذا لم توجد رسوم.");
        var marketing = request.ServiceType is "CarMarketing" or "PropertyMarketing";
        var provinces = marketing ? (input.Provinces??[]).Distinct().ToArray() : [];
        if (marketing && (provinces.Length is 0 or >12 || await db.Provinces.CountAsync(x=>provinces.Contains(x.Id))!=provinces.Length))
            return Invalid("اختر محافظات تسويق صحيحة.");
        var session = request.ServiceType=="Daleel" ? input.SessionAt?.UtcDateTime : null;
        if (request.ServiceType=="Daleel" && (session==null || session<=DateTime.UtcNow || (request.Deadline.HasValue && DateOnly.FromDateTime(session.Value.AddHours(3))>request.Deadline)))
            return Invalid("اختر موعد جلسة لاحقاً للوقت الحالي وضمن مهلة الطلب بتوقيت الأردن.");
        var offer = await db.Offers.SingleOrDefaultAsync(o=>o.RequestId==id && o.AgentUserId==Uid && o.Status=="Pending");
        if (offer==null){offer=new Offer {RequestId=id,AgentUserId=Uid,Status="Pending"};db.Add(offer);}
        offer.Days=input.Days; offer.Notes=input.Notes!.Trim(); offer.Price=input.Price; offer.OfficialFees=request.ServiceType=="Transaction"?input.OfficialFees:null; offer.WorkProvinceId=provinces.FirstOrDefault(); offer.SessionAt=session; offer.UpdatedAt=DateTime.UtcNow;
        await db.SaveChangesAsync();
        await db.Set<OfferProvince>().Where(p=>p.OfferId==offer.Id).ExecuteDeleteAsync();
        db.AddRange(provinces.Select(p=>new OfferProvince {OfferId=offer.Id,ProvinceId=p}));
        Notify(request.ClientUserId,id,"Offer","وصل عرض جديد",request.Title);
        await db.SaveChangesAsync(); await tx.CommitAsync();
        return Json(new {ok=true,value=new {id=offer.Id.ToString()}});
    }

    [Authorize(Roles="Agent"), HttpPost("offers/{id:long}/withdraw")]
    public async Task<IActionResult> Withdraw(long id)
    {
        await using var tx=await db.Database.BeginTransactionAsync();
        var changed=await db.Offers.Where(x=>x.Id==id && x.AgentUserId==Uid && x.Status=="Pending")
            .ExecuteUpdateAsync(u=>u.SetProperty(x=>x.Status,"Withdrawn").SetProperty(x=>x.UpdatedAt,DateTime.UtcNow));
        if(changed!=1)return Invalid("العرض غير متاح للسحب.");
        var request=await db.Offers.Where(o=>o.Id==id).Select(o=>o.Request).SingleAsync();
        Notify(request.ClientUserId,request.Id,"Offer","سحب الوكيل عرضه",request.Title);await db.SaveChangesAsync();await tx.CommitAsync();return Json(new{ok=true});
    }

    [Authorize(Roles="Client"), HttpPost("requests/{id:long}/accept/{offerId:long}")]
    public async Task<IActionResult> Accept(long id,long offerId)
    {
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var request=await db.Requests.Include(x=>x.Offers).SingleOrDefaultAsync(x=>x.Id==id && x.ClientUserId==Uid && x.DeletedAt==null && x.Visibility=="Visible");
        var offer=request?.Offers.SingleOrDefault(o=>o.Id==offerId && o.Status=="Pending");
        if(request?.Status!="Published" || offer==null || offer.SessionAt<=DateTime.UtcNow) return Invalid("العرض غير متاح للقبول.");
        if(!await db.Users.AnyAsync(u=>u.Id==offer.AgentUserId && u.AccountStatus=="Active" && u.AgentApprovalStatus=="Approved"))
            return Invalid("تعذر قبول العرض لأن الوكيل غير نشط أو غير معتمد.");
        var acceptedAt=DateTime.UtcNow;
        foreach(var o in request.Offers.Where(o=>o.Status=="Pending")){o.Status=o==offer?"Accepted":"Rejected";o.UpdatedAt=acceptedAt;if(o!=offer)Notify(o.AgentUserId,id,"Offer","اختار العميل عرضاً آخر",request.Title);}
        if(request.ServiceType=="Daleel")request.MeetingRoomId=Guid.NewGuid();
        request.Status="AwaitingPayment";request.UpdatedAt=DateTime.UtcNow;
        var payment=new Payment {RequestId=id,OfferId=offerId,AgentAmount=offer.Price,OfficialFees=offer.OfficialFees,ServiceFee=1,Currency="JOD",Status="Pending",EntitlementStatus="AwaitingPayment",BillReference=(HttpContext.RequestServices.GetRequiredService<Wakeel.Services.Payments.IPaymentProvider>().Name=="Simulated"?"SIM-BILL-":"BILL-")+Guid.NewGuid().ToString("N")};
        db.Add(payment);Notify(offer.AgentUserId,id,"Offer","تم قبول عرضك",request.Title);
        Notify(Uid,id,"Payment","معاملتك بانتظار الدفع",request.Title);
        await db.SaveChangesAsync();await tx.CommitAsync();
        return Json(new {ok=true,value=new {id=payment.Id.ToString()}});
    }

    void Notify(string recipient,long requestId,string type,string title,string body,long? messageId=null) =>
        db.Add(new Notification {RecipientUserId=recipient,CreatedByUserId=Uid,RequestId=requestId,Type=type,Title=title,Body=body,MessageId=messageId});

    public sealed record Photo(string Data);
    public sealed class RequestForm
    {
        public string? Title {get;set;} public string? ExactTitle {get;set;} public string? Description {get;set;}
        public string? City {get;set;} public string? MinistryId {get;set;} public string? DepartmentId {get;set;}
        public string? ServiceId {get;set;} public string? ApplicationUrl {get;set;} public string? Priority {get;set;}
        public short? TargetDays {get;set;} public decimal? Budget {get;set;}
        public string? Make {get;set;} public string? Model {get;set;} public short? Year {get;set;} public int? Mileage {get;set;}
        public string? Fuel {get;set;} public string? Condition {get;set;} public string? Area {get;set;} public string? Kind {get;set;}
        public decimal? Size {get;set;} public decimal? AskingPrice {get;set;} public List<Photo>? Photos {get;set;}
    }
    [Authorize(Roles="Client"),HttpPost("requests/{type}/{status}")]
    public async Task<IActionResult> SaveRequest(string type,string status,[FromQuery] long? draft,[FromBody] RequestForm? input)
    {
        if(input==null || !ModelState.IsValid || status is not ("published" or "draft")) return Invalid("تحقق من بيانات الطلب.");
        var service=type switch {"transaction"=>"Transaction","daleel"=>"Daleel","car-marketing"=>"CarMarketing","property-marketing"=>"PropertyMarketing",_=>null};
        if(service==null) return NotFound();
        var published=status=="published";
        static string? Clean(string? value) => string.IsNullOrWhiteSpace(value)?null:value.Trim();
        var now=DateTime.UtcNow;
        await using var tx=await db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
        var request=draft.HasValue?await db.Requests.Include(r=>r.Attachments).SingleOrDefaultAsync(r=>r.Id==draft && r.ServiceType==service && r.ClientUserId==Uid && r.DeletedAt==null && r.Visibility=="Visible"):null;
        if(draft.HasValue && (request==null || request.Status is not ("Published" or "AwaitingPayment" or "Draft") || (request.Status!="Draft" && !published) ||
            await db.Payments.AnyAsync(p=>p.RequestId==draft && (p.Status=="Paid" || p.Status=="Processing" || p.Status=="Refunded")))) return Invalid("تعذر تعديل الطلب بحالته الحالية.");
        request??=new Request {ClientUserId=Uid,ServiceType=service,Visibility="Visible"};
        var days=input.TargetDays.GetValueOrDefault();
        request.Description=Clean(input.Description);request.ProvinceId=Clean(input.City);
        if(days is <0 or >365 || request.Description?.Length>3000 || (request.ProvinceId!=null && !await db.Provinces.AnyAsync(p=>p.Id==request.ProvinceId)))return Invalid("تحقق من المدة والوصف والمحافظة.");
        request.TargetDays=days==0?null:days;request.Deadline=days==0?null:DateOnly.FromDateTime(now.AddHours(3)).AddDays(days);
        request.Priority=input.Priority switch {"urgent"=>"Urgent","high"=>"High",_=>"Normal"};
        if(service=="Transaction"){
            var dep=await db.Departments.FindAsync(Clean(input.DepartmentId));
            var item=await db.CatalogueServices.FindAsync(Clean(input.ServiceId));
            if((dep!=null && (dep.MinistryId!=input.MinistryId || (dep.ProvinceId!=null && dep.ProvinceId!=request.ProvinceId))) ||
                (item!=null && item.GroupId!=dep?.GroupId) || input.Budget is <0 or >1000000 ||
                (published && (dep==null || request.ProvinceId==null || request.Description?.Length is not >=20 || (item==null && (input.ServiceId!="other" || Clean(input.ExactTitle)?.Length is not >=3)))))
                return Invalid("تحقق من جهة المعاملة ونوعها ووصفها والميزانية.");
            request.DepartmentId=dep?.Id;request.CatalogueServiceId=item?.Id;request.Budget=input.Budget;
            request.Title=item?.Name??Clean(input.ExactTitle)??"مسودة معاملة";
        }else if(service=="Daleel"){
            request.ApplicationUrl=Clean(input.ApplicationUrl);request.Title=Clean(input.Title)??"مسودة دليلك";
            if((request.ApplicationUrl!=null && (!Uri.TryCreate(request.ApplicationUrl,UriKind.Absolute,out var uri) || uri.Scheme is not ("http" or "https") || request.ApplicationUrl.Length>2000)) ||
                (published && (Clean(input.Title)?.Length is not >=3 || request.ApplicationUrl==null || days==0)))return Invalid("تحقق من عنوان الجلسة والرابط والمدة.");
            request.DurationMinutes=30;
        }else{
            request.Area=Clean(input.Area);request.AskingPrice=input.AskingPrice>0?input.AskingPrice:null;request.ItemCondition=Clean(input.Condition);request.SaleStage="Searching";
            if(request.Area?.Length>160 || request.ItemCondition?.Length>30 || input.AskingPrice is <0 or >1000000000 ||
                (published && (request.Area?.Length is not >=2 || request.ItemCondition==null || request.AskingPrice==null || days==0 || request.ProvinceId==null || input.Photos?.Count is not >0)))return Invalid("أكمل بيانات التسويق والصور.");
            if(service=="CarMarketing"){
                request.CarMake=Clean(input.Make);request.CarModel=Clean(input.Model);request.CarYear=input.Year>0?input.Year:null;
                request.Mileage=input.Mileage;request.Fuel=Clean(input.Fuel);request.Title=$"تسويق {request.CarMake} {request.CarModel} {request.CarYear}".Trim();
                if(request.CarMake?.Length>60 || request.CarModel?.Length>60 || request.Fuel?.Length>30 || request.CarYear<1950 || request.CarYear>now.Year+1 || request.Mileage is <0 or >3000000 ||
                    (published && (request.CarMake==null || request.CarModel==null || request.CarYear==null || request.Fuel==null)))return Invalid("تحقق من مواصفات السيارة.");
            }else{
                request.PropertyKind=Clean(input.Kind); request.PropertySize=input.Size>0?input.Size:null;
                request.Title=$"تسويق {request.PropertyKind??"عقار"} {request.Area}".Trim();
                if(request.PropertyKind?.Length>30 || input.Size is <0 or >10000000 || (published && (request.PropertyKind==null || request.PropertySize==null)))return Invalid("تحقق من مواصفات العقار.");
            }
        }
        if(request.Title.Length>250)return Invalid("عنوان الطلب طويل.");
        request.Status=published?"Published":"Draft";request.UpdatedAt=now;
        if(!draft.HasValue){
            var prefix=type switch {"daleel"=>"Ygu","car-marketing"=>"MYgu","property-marketing"=>"MYpro",_=>"FYT"};
            request.RequestNumber=Guid.NewGuid().ToString("N");db.Add(request);await db.SaveChangesAsync();
            request.RequestNumber=$"{prefix}-{request.Id}";
        }else{
            await db.Offers.Where(o=>o.RequestId==draft && (o.Status=="Pending" || o.Status=="Accepted")).ExecuteUpdateAsync(u=>u.SetProperty(o=>o.Status,"Cancelled").SetProperty(o=>o.UpdatedAt,now));
            await db.Payments.Where(p=>p.RequestId==draft && p.Status=="Pending").ExecuteUpdateAsync(u=>u.SetProperty(p=>p.Status,"Cancelled").SetProperty(p=>p.EntitlementStatus,"Cancelled").SetProperty(p=>p.UpdatedAt,now));
        }
        var written=new List<string>();var obsolete=new List<string>();bool committed=false;
        try{
            if(service is "CarMarketing" or "PropertyMarketing"){
                var photos=input.Photos??[]; if(photos.Count>6)return Invalid("الحد الأقصى ست صور.");
                var existing=request.Attachments.Where(a=>a.Purpose!="ChatDocument").ToDictionary(a=>"/files/"+a.Id);
                for(short i=0;i<photos.Count;i++){
                    var data=photos[i]?.Data;if(string.IsNullOrEmpty(data))return Invalid("صورة غير صالحة.");
                    if(existing.Remove(data,out var old)){old.SortOrder=i;continue;}
                    var comma=data.IndexOf(','); if(comma<0 || data.Length>220000)return Invalid("صورة غير صالحة.");
                    var mime=data[..comma] switch {"data:image/jpeg;base64"=>"image/jpeg","data:image/png;base64"=>"image/png","data:image/webp;base64"=>"image/webp",_=>null};
                    if(mime==null)return Invalid("نوع الصورة غير مقبول.");
                    byte[] bytes; try{bytes=Convert.FromBase64String(data[(comma+1)..]);}catch(FormatException){return Invalid("صورة غير صالحة.");}
                    if(!ValidImage(bytes,mime))return Invalid("محتوى الصورة غير صالح.");
                    Directory.CreateDirectory(MediaRoot);var key=Guid.NewGuid().ToString("N");var path=Path.Combine(MediaRoot,key);written.Add(path);
                    await System.IO.File.WriteAllBytesAsync(path,bytes);
                    db.Add(new Attachment {RequestId=request.Id,UploadedByUserId=Uid,Purpose=service=="CarMarketing"?"CarExterior":"PropertyPhoto",StoragePath=key,OriginalFileName=$"photo-{i+1}."+mime[6..],ContentType=mime,SizeBytes=bytes.Length,SortOrder=i});
                }
                foreach(var old in existing.Values){db.Remove(old);if(Guid.TryParseExact(old.StoragePath,"N",out _))obsolete.Add(Path.Combine(MediaRoot,old.StoragePath));}
            }
            if(published)Notify(Uid,request.Id,"Request","تم طرح الطلب",request.Title);
            await db.SaveChangesAsync();await tx.CommitAsync();committed=true;
        }finally{foreach(var path in committed?obsolete:written)System.IO.File.Delete(path);}
        return Json(new {ok=true,value=new {id=request.Id.ToString()}});
    }

    static bool ValidImage(byte[] bytes,string mime)=>bytes.Length>=12 && mime switch {
        "image/png"=>bytes.AsSpan(0,8).SequenceEqual(new byte[]{137,80,78,71,13,10,26,10}),
        "image/jpeg"=>bytes[0]==255 && bytes[1]==216 && bytes[2]==255,
        "image/webp"=>bytes.AsSpan(0,4).SequenceEqual("RIFF"u8) && bytes.AsSpan(8,4).SequenceEqual("WEBP"u8),_=>false};

    [HttpGet("/files/{id:long}")]
    public async Task<IActionResult> Download(long id)
    {
        var admin=User.IsInRole("Admin");var agent=User.IsInRole("Agent");
        var file=await db.Attachments.AsNoTracking().Where(a=>a.Id==id && a.Request.DeletedAt==null && (admin ||
           (a.Purpose=="ChatDocument" ? a.Request.Visibility=="Visible" && (a.Request.Status=="Active" || a.Request.Status=="Completed") && a.Request.Payments.Any(p=>p.Status=="Paid" && p.Offer.Status=="Accepted" && (a.Request.ClientUserId==Uid || (p.Offer.AgentUserId==Uid && p.PaidAt<=a.CreatedAt))) :
           a.Request.ClientUserId==Uid || (agent && a.Request.Visibility=="Visible" && (a.Request.Status=="Published" || a.Request.Offers.Any(o=>o.AgentUserId==Uid)))))).SingleOrDefaultAsync();
        if(file==null || !Guid.TryParseExact(file.StoragePath,"N",out _))return NotFound();
        var path=Path.Combine(MediaRoot,file.StoragePath);if(!System.IO.File.Exists(path))return NotFound();
        Response.Headers.XContentTypeOptions="nosniff";return PhysicalFile(path,file.ContentType,file.Purpose=="ChatDocument"?file.OriginalFileName:null);
    }
}
