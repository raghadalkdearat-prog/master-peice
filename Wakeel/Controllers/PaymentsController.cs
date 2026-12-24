using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Services.Payments;
namespace Wakeel.Controllers;

public record CheckoutSummary(long AttemptId,long PaymentId,long RequestId,string Title,decimal Amount,decimal? OfficialFees,decimal Fee,decimal Total,string State,string Reference);
[Authorize(Roles="Client"),AutoValidateAntiforgeryToken,ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public class PaymentsController(PaymentService service,IPaymentProvider provider,ApplicationDbContext db,PaymentSettings settings,
    PayPalOptions paypal,PayPalCheckoutService paypalCheckout,ILogger<PaymentsController> logger):Controller
{
    private string Uid=>User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    [HttpPost("/payments/{id:long}/start")]
    public async Task<IActionResult> Start(long id)
    {
        if(paypal.Enabled && !await db.PaymentAttempts.AnyAsync(a=>a.PaymentId==id && a.Status=="Processing" &&
            a.ProviderName==provider.Name && a.Payment.Request.ClientUserId==Uid))
            return Json(new {url="/payments/paypal/"+id});
        var origin=new UriBuilder(Request.Scheme,"localhost",HttpContext.Connection.LocalPort).Uri;
        try{return Json(new {url=await service.Start(id,Uid,origin)});}
        catch(CheckoutException ex){return Conflict(new {error=ex.Message});}
    }
    [HttpGet("/payments/{id:long}/return")]
    public async Task<IActionResult> Back(long id,long attempt)
    {
        var a=await db.PaymentAttempts.AsNoTracking().Where(x=>x.Id==attempt && x.PaymentId==id && x.Payment.Request.ClientUserId==Uid)
            .Select(x=>new{x.ProviderName,x.Payment.RequestId}).SingleOrDefaultAsync();
        if(a==null || a.ProviderName!=provider.Name)return NotFound();
        return LocalRedirect("/Master-Client-Cycle/master-payments/payments.html?request="+a.RequestId);
    }
    private async Task<CheckoutSummary?> Read(long attempt)
    {
        var cutoff=DateTime.UtcNow.AddMinutes(-settings.Timeout);
        return await db.PaymentAttempts.AsNoTracking().Where(a=>a.Id==attempt && a.ProviderName==provider.Name && a.Payment.Request.ClientUserId==Uid)
            .Select(a=>new CheckoutSummary(a.Id,a.PaymentId,a.Payment.RequestId,a.Payment.Request.Title,a.AgentAmount,a.OfficialFees,a.ServiceFee,
                a.TotalAmount??a.AgentAmount+a.ServiceFee+(a.OfficialFees??0),a.ProviderName=="Simulated" && a.Status=="Cancelled"?"Expired":a.ProviderName=="CliQ" && a.Status=="Processing" && a.CreatedAt<=cutoff?"Unconfirmed":a.Status,
                a.Payment.ReceiptNumber??("PAY-"+a.Id))).SingleOrDefaultAsync();
    }
    [HttpGet("/payments/cliq/{attempt:long}")]
    public async Task<IActionResult> Checkout(long attempt)
    {
        var data=await Read(attempt);
        if(data==null)return NotFound();
        ViewData["Cliq"]=data;
        ViewData["Simulated"]=provider.Name=="Simulated";
        ViewData["ServiceType"]=await db.Requests.Where(r=>r.Id==data.RequestId && r.ClientUserId==Uid).Select(r=>r.ServiceType).SingleAsync();
        ViewData["History"]=await db.PaymentAttempts.AsNoTracking().Where(a=>a.PaymentId==data.PaymentId && a.Payment.Request.ClientUserId==Uid)
            .OrderByDescending(a=>a.Id).Select(a=>new {id=a.Id.ToString(),date=DateTime.SpecifyKind(a.CreatedAt,DateTimeKind.Utc),status=a.Status}).ToListAsync();
        return View("~/Views/SimulatedPay/Checkout.cshtml");
    }
    [HttpPost("/payments/cliq/{attempt:long}/status")]
    public async Task<IActionResult> Status(long attempt)
    {
        var data=await Read(attempt);
        return data==null?NotFound():Json(data);
    }

    public record PayPalPage(long Id,long RequestId,string Number,string Title,decimal AgentAmount,
        decimal? OfficialFees,decimal Fee,decimal Total,decimal UsdTotal,string State,string? Receipt,
        string? ClientId,string? ActiveOrder,bool CapturePending,bool Ready);

    [HttpGet("/payments/paypal/{id:long}")]
    public async Task<IActionResult> PayPal(long id, bool embedded = false)
    {
        if(!paypal.Enabled)return NotFound();
        var p=await db.Payments.AsNoTracking().Include(x=>x.Request).Include(x=>x.PaymentAttempts)
            .SingleOrDefaultAsync(x=>x.Id==id && x.Request.ClientUserId==Uid && x.Request.DeletedAt==null);
        if(p==null)return NotFound();
        var attempt=p.PaymentAttempts.Where(x=>x.ProviderName=="PayPal" && x.Status is ("Processing" or "Paid"))
            .OrderByDescending(x=>x.Id).FirstOrDefault();
        if(p.Status is ("Paid" or "Refunded") && attempt?.Status!="Paid")return NotFound();
        var ready=paypal.Ready && p.Request.Status=="AwaitingPayment" && p.Request.Visibility=="Visible" &&
            (p.Status=="Pending" || p.Status=="Processing" && attempt!=null);
        var page = new PayPalPage(p.Id,p.RequestId,p.Request.RequestNumber,p.Request.Title,
            p.AgentAmount,p.OfficialFees,p.ServiceFee,p.TotalAmount!.Value,attempt?.ProviderAmount??paypal.Quote(p.TotalAmount.Value),
            p.Status,p.ReceiptNumber,ready?paypal.ClientId:null,attempt?.Status=="Processing"?attempt.ProviderReference:null,
            attempt?.Status=="Processing" && attempt.MessageId!=null,ready);
        if (!embedded) return View("~/Views/PayPal/Checkout.cshtml",page);
        ViewData["EmbeddedCheckout"] = true;
        return PartialView("~/Views/PayPal/_CheckoutContent.cshtml",page);
    }

    public record PayPalApproval(string? Order);

    [HttpPost("/payments/paypal/{id:long}/order")]
    public Task<IActionResult> CreatePayPal(long id)=>PayPalResult(id,async()=>new {order=await paypalCheckout.Create(id,Uid)});

    [HttpPost("/payments/paypal/{id:long}/capture")]
    public Task<IActionResult> CapturePayPal(long id,[FromBody] PayPalApproval approval)=>
        PayPalResult(id,async()=>new {state=await paypalCheckout.Capture(id,Uid,approval?.Order)});

    [HttpPost("/payments/paypal/{id:long}/cancel")]
    public Task<IActionResult> CancelPayPal(long id,[FromBody] PayPalApproval approval)=>PayPalResult(id,async()=>{
        await paypalCheckout.Cancel(id,Uid,approval?.Order);
        return new {ok=true};
    });

    private async Task<IActionResult> PayPalResult(long id,Func<Task<object>> run)
    {
        if(!paypal.Ready)return Conflict(new {error="الدفع عبر PayPal غير متاح حاليًا."});
        try{return Json(await run());}
        catch(CheckoutException ex){return Conflict(new {error=ex.Message});}
        catch(Exception ex) when(ex is HttpRequestException or OperationCanceledException or InvalidDataException or System.Text.Json.JsonException){
            logger.LogWarning("PayPal operation for payment {PaymentId} unavailable ({Type}).",id,ex.GetType().Name);
            return StatusCode(503,new {error="تعذّر تأكيد نتيجة PayPal الآن. حدّث الصفحة للتحقق من الحالة."});
        }
    }
}
