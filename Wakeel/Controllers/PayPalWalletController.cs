using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Wakeel.Services.Payments;

namespace Wakeel.Controllers;

[Authorize(Roles="Client"),AutoValidateAntiforgeryToken,ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
[Route("wallet/topups/paypal/{reference}")]
public sealed class PayPalWalletController(PayPalWalletService wallet,ILogger<PayPalWalletController> logger):Controller
{
    public record Approval(string? Order);
    private string Uid=>User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpPost("order")]
    public IActionResult Order(string reference)=>StatusCode(410,new {error="مساعد وكيل مجاني ولا يحتاج إلى شحن الرصيد."});

    [HttpPost("capture")]
    public Task<IActionResult> Capture(string reference,[FromBody] Approval? approval)=>
        Run(async()=>new {state=await wallet.Capture(reference,Uid,approval?.Order)});

    [HttpPost("cancel")]
    public Task<IActionResult> Cancel(string reference,[FromBody] Approval? approval)=>
        Run(async()=>new {state=await wallet.Cancel(reference,Uid,approval?.Order)});

    [HttpPost("status")]
    public Task<IActionResult> Status(string reference)=>Run(async()=>new {state=await wallet.Status(reference,Uid)});

    private async Task<IActionResult> Run(Func<Task<object>> run)
    {
        if(!ModelState.IsValid)return BadRequest(new {error="تحقق من بيانات محاولة الشحن."});
        try{return Json(await run());}
        catch(CheckoutException ex){return Conflict(new {error=ex.Message});}
        catch(Exception ex) when(ex is HttpRequestException or OperationCanceledException or InvalidDataException or JsonException){
            logger.LogWarning("PayPal wallet operation unavailable ({Type}).",ex.GetType().Name);
            return StatusCode(503,new {error="تعذّر التحقق من شحن الرصيد الآن. حاوِل مرة أخرى."});
        }
    }
}
