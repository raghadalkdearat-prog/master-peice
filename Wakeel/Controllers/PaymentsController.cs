using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Services.Payments;
namespace Wakeel.Controllers;

public record CheckoutSummary(long AttemptId,long PaymentId,long RequestId,string Title,decimal Amount,decimal? OfficialFees,decimal Fee,decimal Total,string State,string Reference);
[Authorize(Roles="Client"),AutoValidateAntiforgeryToken,ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public class PaymentsController(PaymentService service,IPaymentProvider provider,ApplicationDbContext db,PaymentSettings settings):Controller
{
    private string Uid=>User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    [HttpPost("/payments/{id:long}/start")]
    public async Task<IActionResult> Start(long id)
    {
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
}
