using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Wakeel.Models;
using Wakeel.Services.Accounts;

namespace Wakeel.Controllers;

[AllowAnonymous, Route("account")]
[AutoValidateAntiforgeryToken, ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class PasswordRecoveryController(UserManager<ApplicationUser> users,
    PasswordRecoveryMail mail) : Controller
{
    public record Page(bool Reset=false,bool Done=false,bool LocalPickup=false,string? Error=null,
        string? UserId=null,string? Token=null,bool EmailConfirmation=false,bool CanResendConfirmation=false,
        bool MobileLink=false);

    [HttpGet("forgot-password")]
    public IActionResult Forgot()=>Show(new(LocalPickup:mail.IsLocalPickup(HttpContext)));

    [HttpPost("forgot-password"), EnableRateLimiting("password-recovery")]
    public Task<IActionResult> Forgot(string? email,CancellationToken cancellationToken)=>
        SendLink(email,confirmation:false,cancellationToken);

    [HttpGet("send-confirmation")]
    public IActionResult SendConfirmation()=>Show(new(EmailConfirmation:true));

    [HttpPost("send-confirmation"), EnableRateLimiting("password-recovery")]
    public Task<IActionResult> SendConfirmation(string? email,CancellationToken cancellationToken)=>
        SendLink(email,confirmation:true,cancellationToken);

    private async Task<IActionResult> SendLink(string? email,bool confirmation,CancellationToken cancellationToken)
    {
        var localPickup=mail.IsLocalPickup(HttpContext);
        email=email?.Trim();
        if(string.IsNullOrEmpty(email) || email.Length>256 || !new EmailAddressAttribute().IsValid(email))
            return Show(new(LocalPickup:localPickup,Error:"أدخل بريدًا إلكترونيًا صالحًا.",EmailConfirmation:confirmation));
        if(mail.AccountPage(HttpContext,confirmation?"/account/confirm-email":"/account/reset-password")==null)
            return Show(new(Error:"إرسال روابط البريد غير متاح حاليًا.",EmailConfirmation:confirmation));

        var user=await users.FindByEmailAsync(email);
        if(user is {AccountStatus:"Active",Email:not null} && (confirmation?!user.EmailConfirmed:localPickup || user.EmailConfirmed))
            await mail.SendAccountLinkAsync(HttpContext,user,confirmation,cancellationToken);
        return confirmation?RedirectToAction(nameof(ConfirmationRequested)):RedirectToAction(nameof(Requested));
    }

    [HttpGet("email-confirmation-requested")]
    public IActionResult ConfirmationRequested()=>Show(new(Done:true,LocalPickup:mail.IsLocalPickup(HttpContext),
        Error:TempData.Peek(PasswordRecoveryMail.ConfirmationDeliveryErrorKey) is true
            ?"تعذّر إرسال رسالة التأكيد. جرّب إعادة الإرسال.":null,
        EmailConfirmation:true,CanResendConfirmation:TempData.Peek(PasswordRecoveryMail.PendingConfirmationKey)!=null));

    [HttpPost("resend-confirmation"), EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> ResendConfirmation(CancellationToken cancellationToken)
    {
        if(TempData.Peek(PasswordRecoveryMail.PendingConfirmationKey)?.ToString() is not {Length:>0} userId)
            return RedirectToAction(nameof(SendConfirmation));
        var user=await users.FindByIdAsync(userId);
        if(user is not {AccountStatus:"Active",Email:not null})
        {
            TempData.Remove(PasswordRecoveryMail.PendingConfirmationKey);
            TempData.Remove(PasswordRecoveryMail.ConfirmationDeliveryErrorKey);
            return RedirectToAction(nameof(SendConfirmation));
        }
        if(user.EmailConfirmed)
        {
            TempData.Remove(PasswordRecoveryMail.PendingConfirmationKey);
            TempData.Remove(PasswordRecoveryMail.ConfirmationDeliveryErrorKey);
            return Show(new(Reset:true,Done:true,EmailConfirmation:true));
        }

        TempData[PasswordRecoveryMail.ConfirmationDeliveryErrorKey]=
            !await mail.SendAccountLinkAsync(HttpContext,user,confirmation:true,cancellationToken);
        return RedirectToAction(nameof(ConfirmationRequested));
    }

    [HttpGet("confirm-email")]
    public IActionResult ConfirmEmail()=>Show(new(Reset:true,EmailConfirmation:true));

    [HttpPost("confirm-email"), EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> ConfirmEmail(string? userId,string? token)
    {
        if(!string.IsNullOrEmpty(userId) && userId.Length<=128 && !string.IsNullOrEmpty(token) && token.Length<=2048)
        {
            var user=await users.FindByIdAsync(userId);
            if(user is {AccountStatus:"Active",Email:not null} && (await users.ConfirmEmailAsync(user,token)).Succeeded)
            {
                if(TempData.Peek(PasswordRecoveryMail.PendingConfirmationKey)?.ToString()==userId)
                {
                    TempData.Remove(PasswordRecoveryMail.PendingConfirmationKey);
                    TempData.Remove(PasswordRecoveryMail.ConfirmationDeliveryErrorKey);
                }
                return Show(new(Reset:true,Done:true,EmailConfirmation:true));
            }
        }
        return Show(new(Reset:true,Error:"رابط التأكيد غير صالح أو انتهت مدته. اطلب رابطًا جديدًا.",EmailConfirmation:true));
    }

    [HttpGet("password-recovery-requested")]
    public IActionResult Requested()=>Show(new(Done:true,LocalPickup:mail.IsLocalPickup(HttpContext)));

    [HttpGet("reset-password")]
    public IActionResult Reset()=>Show(new(Reset:true));

    [HttpPost("reset-password"), EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> Reset(string? userId,string? token,string? password,string? confirmation)
    {
        const string invalidLink="رابط الاستعادة غير صالح أو انتهت مدته. اطلب رابطًا جديدًا.";
        if(string.IsNullOrEmpty(userId) || userId.Length>128 || string.IsNullOrEmpty(token) || token.Length>2048)
            return Show(new(Reset:true,Error:invalidLink));
        if(string.IsNullOrEmpty(password) || password!=confirmation || password.Length>128)
            return Show(new(Reset:true,Error:"تحقّق من كلمة المرور الجديدة وتأكيدها.",UserId:userId,Token:token));

        var user=await users.FindByIdAsync(userId);
        if(user is not {AccountStatus:"Active"})return Show(new(Reset:true,Error:invalidLink));
        var result=await users.ResetPasswordAsync(user,token,password);
        if(result.Succeeded)
            return MobileAccountLinks.IsMobileRequest(HttpContext)
                ? Show(new(Reset:true,Done:true))
                : RedirectToAction(nameof(Completed));
        return result.Errors.Any(error=>error.Code.StartsWith("Password",StringComparison.Ordinal))
            ?Show(new(Reset:true,Error:"اختر كلمة مرور من ١٢ حرفًا على الأقل، فيها حرف كبير وصغير ورقم ورمز.",
                UserId:userId,Token:token))
            :Show(new(Reset:true,Error:invalidLink));
    }

    [HttpGet("password-reset-completed")]
    public IActionResult Completed()=>Show(new(Reset:true,Done:true));

    private IActionResult Show(Page model)
    {
        Response.Headers["Referrer-Policy"]="no-referrer";
        return View("~/Views/PasswordRecovery/Index.cshtml",model with {MobileLink=MobileAccountLinks.IsMobileRequest(HttpContext)});
    }
}
