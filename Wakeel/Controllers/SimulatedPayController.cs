using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Services.Payments;
namespace Wakeel.Controllers;

public record BankEntry(string Reference,decimal Amount,string Recipient,string State);
[Authorize(Roles="Client"),AutoValidateAntiforgeryToken,ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public class SimulatedPayController(ApplicationDbContext db,IPaymentProvider provider,PaymentService payments):Controller
{
    string Uid=>User.FindFirstValue(ClaimTypes.NameIdentifier)!;
    async Task<BankEntry?> Owned(string reference){
        if(provider.Name!="Simulated")return null;
        if(reference.StartsWith("PAY-") && long.TryParse(reference[4..],out var id))
            return await db.PaymentAttempts.Where(a=>a.Id==id && a.ProviderName=="Simulated" && a.Payment.Request.ClientUserId==Uid)
                .Select(a=>new BankEntry(reference,a.TotalAmount!.Value,a.Payment.Request.Title,a.Status)).SingleOrDefaultAsync();
        return await db.WalletTopUps.Where(t=>t.MerchantReference==reference && t.UserId==Uid && t.ProviderName=="Simulated")
            .Select(t=>new BankEntry(reference,t.Amount,"محفظة مساعد وكيل",t.Status)).SingleOrDefaultAsync();
    }
    [HttpGet("/sim/bank/{reference}")]
    public async Task<IActionResult> Bank(string reference){
        var entry=await Owned(reference);return entry==null?NotFound():View("Bank",entry);
    }
    [HttpPost("/sim/bank/{reference}/{actionName}")]
    public async Task<IActionResult> Decide(string reference,string actionName){
        var entry=await Owned(reference);
        if(entry==null)return NotFound();
        if(actionName is not ("approve" or "reject" or "wait"))return BadRequest();
        if(entry.State=="Processing" && actionName!="wait"){
            if(reference.StartsWith("PAY-")){
                var id=long.Parse(reference[4..]);
                var token=await db.PaymentAttempts.Where(a=>a.Id==id).Select(a=>a.ProviderReference).SingleAsync();
                await payments.DecideSimulation(token!,Uid,actionName=="approve"?"Paid":"Failed");
            }else{
                await using var tx=await db.Database.BeginTransactionAsync();
                var row=await db.WalletTopUps.FromSqlInterpolated($"SELECT * FROM dbo.WalletTopUps WITH (UPDLOCK,ROWLOCK) WHERE MerchantReference={reference} AND UserId={Uid}").SingleAsync();
                if(row.Status=="Processing"){
                    if(row.ExpiresAt<=DateTime.UtcNow)await db.Database.ExecuteSqlRawAsync("EXEC dbo.ExpireWalletTopUps");
                    else if(actionName=="approve")await db.Database.ExecuteSqlInterpolatedAsync($"EXEC dbo.CompleteWalletTopUp {reference}");
                    else await db.Database.ExecuteSqlInterpolatedAsync($"EXEC dbo.FailWalletTopUp {reference}");
                }
                await tx.CommitAsync();
            }
        }
        return View("Bank",await Owned(reference));
    }
    public record AmountInput(decimal Amount);
    public class CreatedTopUp {public int Id{get;set;}public string MerchantReference{get;set;}="";public decimal Amount{get;set;}public string Status{get;set;}="";public DateTime ExpiresAt{get;set;}}
    // Preserve reconciliation of historical top-ups; prevent new charges.
    [HttpPost("/wallet/topups")]
    public IActionResult Create()=>StatusCode(410,new {error="مساعد وكيل مجاني ولا يحتاج إلى شحن الرصيد."});
    [HttpPost("/wallet/topups/{reference}/status")]
    public async Task<IActionResult> Status(string reference){
        var row=await db.WalletTopUps.AsNoTracking().SingleOrDefaultAsync(t=>t.UserId==Uid && t.MerchantReference==reference && t.ProviderName==provider.Name);
        return row==null?NotFound():Json(new {state=row.Status,total=row.Amount,reference});
    }
}
