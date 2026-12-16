using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Wakeel.Data;
using Wakeel.Models;
using Wakeel.Services.Accounts;

namespace Wakeel.Controllers;

[Route("account")]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public class AccountController(UserManager<ApplicationUser> users, SignInManager<ApplicationUser> signIn,
    ApplicationDbContext db, IAntiforgery antiforgery,PasswordRecoveryMail mail) : Controller
{
    private static readonly Dictionary<string, string> Dashboards = new()
    {
        ["Admin"] = "/Master-Admin-Cycle/master-admin-dash/dashboard.html",
        ["Agent"] = "/Master-Agent-Cycle/master-agent-dash/dashboard.html",
        ["Client"] = "/Master-Client-Cycle/master-client-dash/client-dash.html"
    };

    [HttpGet("token")]
    public IActionResult Token() => Json(new { token = antiforgery.GetAndStoreTokens(HttpContext).RequestToken });

    [HttpPost("login"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Login(string email, string password, bool remember)
    {
        const string error = "البريد الإلكتروني أو كلمة المرور غير صحيحة أو الحساب غير نشط.";
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(password)) return Failure(error);
        var user = await users.FindByEmailAsync(email.Trim());
        if (user is null || user.AccountStatus != "Active" || !Dashboards.TryGetValue(user.AccountType, out var url)
            || !await users.IsInRoleAsync(user, user.AccountType)) return Failure(error);
        var result = await signIn.PasswordSignInAsync(user, password, remember, lockoutOnFailure: true);
        if (!result.Succeeded) return Failure(error);
        return Json(new { ok = true, session = new { role = user.AccountType.ToLowerInvariant() }, url });
    }

    [HttpPost("register"), ValidateAntiForgeryToken, EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> Register(string accountType, string fullName, string email, string phone,
        string password, string confirmPassword, string terms)
    {
        var role = accountType switch { "client" => "Client", "agent" => "Agent", _ => null };
        if (role is null || terms != "on" || string.IsNullOrWhiteSpace(fullName) ||
            fullName.Trim().Length is < 2 or > 90 || string.IsNullOrWhiteSpace(email) || email.Length > 256 ||
            !new EmailAddressAttribute().IsValid(email.Trim()) ||
            !System.Text.RegularExpressions.Regex.IsMatch(phone ?? "", @"^07[789][0-9]{7}$"))
            return Failure("تحقق من الاسم والبريد ورقم الهاتف والموافقة على الشروط.");
        if (string.IsNullOrEmpty(password) || password != confirmPassword)
            return Failure("تحقق من كلمة المرور وتأكيدها.");

        var user = new ApplicationUser { FullName = fullName.Trim(), AccountType = role,
            UserName = email.Trim(), Email = email.Trim(), PhoneNumber = phone,
            AgentApprovalStatus = role == "Agent" ? "Pending" : null, TermsAcceptedAt = DateTime.UtcNow };
        await using var transaction = await db.Database.BeginTransactionAsync();
        var created = await users.CreateAsync(user, password);
        if (!created.Succeeded)
            return Failure(created.Errors.Any(e => e.Code.StartsWith("Password", StringComparison.Ordinal))
                ? "اختر كلمة مرور من 12 حرفًا على الأقل، فيها حرف كبير وصغير ورقم ورمز."
                : "تعذّر تسجيل الحساب بهذه البيانات. إذا سبق تسجيلك، استخدم صفحة الدخول.");
        var assigned = await users.AddToRoleAsync(user, role);
        if (!assigned.Succeeded) return Failure("تعذّر إسناد دور الحساب.");
        await transaction.CommitAsync();
        TempData[PasswordRecoveryMail.PendingConfirmationKey]=user.Id;
        TempData[PasswordRecoveryMail.ConfirmationDeliveryErrorKey]=
            !await mail.SendAccountLinkAsync(HttpContext,user,confirmation:true,HttpContext.RequestAborted);
        return Json(new { ok = true, url = "/account/email-confirmation-requested" });
    }

    [Authorize, HttpPost("password"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Password(string oldPassword, string newPassword)
    {
        var user = await users.GetUserAsync(User);
        if (user is null) return Unauthorized();
        if (string.IsNullOrEmpty(oldPassword) || string.IsNullOrEmpty(newPassword)) return Failure("أدخل كلمتي المرور.");
        var result = await users.ChangePasswordAsync(user, oldPassword, newPassword);
        if (!result.Succeeded) return Failure("تحقق من كلمة المرور الحالية وشروط كلمة المرور الجديدة (12 حرفًا، كبير وصغير ورقم ورمز).");
        await signIn.RefreshSignInAsync(user);
        return Json(new { ok = true });
    }

    [HttpPost("logout"), ValidateAntiForgeryToken]
    public async Task<IActionResult> Logout()
    {
        await signIn.SignOutAsync();
        return Json(new { ok = true });
    }

    private IActionResult Failure(string error) => BadRequest(new { ok = false, error });
}
