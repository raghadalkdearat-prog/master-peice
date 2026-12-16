using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Wakeel.Data;
using Wakeel.Services.Payments;
namespace Wakeel.Controllers;

public record BankEntry(string Reference,decimal Amount,string Recipient,string State);
[Authorize(Roles="Client"),AutoValidateAntiforgeryToken,ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public class SimulatedPayController(ApplicationDbContext db,IPaymentProvider provider,PaymentService payments,PaymentSettings settings):Controller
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
    [HttpPost("/wallet/topups")]
    public async Task<IActionResult> Create([FromBody]AmountInput? input,[FromServices] PayPalOptions paypal,
        [FromServices] PayPalWalletService paypalWallet){
        if(!ModelState.IsValid || input==null || input.Amount is <1 or >50 || decimal.Round(input.Amount,3)!=input.Amount)return BadRequest(new {error="اختر مبلغاً بين 1 و50 ديناراً."});
        if(paypal.Enabled){
            try{return Json(await paypalWallet.Begin(Uid,input.Amount,30));}
            catch(CheckoutException e){return Conflict(new {error=e.Message});}
        }
        // Keep the durable TOP reference before an external initiation whose response may be lost.
        await using var tx=await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
        if(provider.Name=="CliQ"){
            var existing=await db.WalletTopUps.Where(t=>t.ProviderName=="CliQ" && t.UserId==Uid && t.Status=="Processing").OrderBy(t=>t.Id).FirstOrDefaultAsync();
            if(existing!=null)return Json(new {reference=existing.MerchantReference,amount=existing.Amount,simulated=false});
        }
        var rows=await db.Database.SqlQuery<CreatedTopUp>($"EXEC dbo.CreateWalletTopUp {Uid},{input.Amount},{provider.Name},{settings.Timeout}").ToListAsync();
        var row=rows.Single();
        if(provider.Name=="CliQ")await tx.CommitAsync();
        var merchant=provider.Name=="CliQ"?WalletSettlement.ExternalReference(row.MerchantReference):row.MerchantReference;
        var url=new Uri("http://127.0.0.1/");
        try{
            var result=await provider.CreatePaymentAsync(new(merchant,row.Amount,"JOD","Wakeel Wallet",url,url,url));
            await db.WalletTopUps.Where(t=>t.Id==row.Id).ExecuteUpdateAsync(s=>s.SetProperty(t=>t.ProviderMessageId,result.ProviderReference));
        }catch(Exception e) when(provider.Name=="CliQ" && e is (HttpRequestException or OperationCanceledException or System.Text.Json.JsonException or InvalidDataException or KeyNotFoundException)){
            // Receipt is uncertain. Keep the original claim for reconciliation.
        }
        if(provider.Name=="Simulated")await tx.CommitAsync();
        return Json(new {reference=row.MerchantReference,amount=row.Amount,simulated=provider.Name=="Simulated"});
    }
    [HttpPost("/wallet/topups/{reference}/status")]
    public async Task<IActionResult> Status(string reference){
        var row=await db.WalletTopUps.AsNoTracking().SingleOrDefaultAsync(t=>t.UserId==Uid && t.MerchantReference==reference && t.ProviderName==provider.Name);
        return row==null?NotFound():Json(new {state=row.Status,total=row.Amount,reference});
    }
}
