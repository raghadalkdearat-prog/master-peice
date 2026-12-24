using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Wakeel.Models;

namespace Wakeel.Controllers;

public partial class AccountController
{
    private const string GoogleError = "تعذّر تسجيل الدخول باستخدام Google. حاول مرة أخرى.";
    private const string LoginPage = "/master-login/login.html";

    public sealed record GoogleAccountForm(string Email, string Name, bool Existing, string? Error = null);

    [HttpPost("google"), ValidateAntiForgeryToken, EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> Google([FromServices] IAuthenticationSchemeProvider schemes)
    {
        if (await schemes.GetSchemeAsync(GoogleDefaults.AuthenticationScheme) is null)
            return GoogleLoginError("تسجيل الدخول باستخدام Google غير متاح حاليًا.");

        var callback = Url.Action(nameof(GoogleCallback), "Account")!;
        return Challenge(signIn.ConfigureExternalAuthenticationProperties(GoogleDefaults.AuthenticationScheme, callback),
            GoogleDefaults.AuthenticationScheme);
    }

    [HttpGet("google/failed")]
    public IActionResult GoogleFailed() => GoogleLoginError(GoogleError);

    [HttpGet("google/callback")]
    public async Task<IActionResult> GoogleCallback()
    {
        var (info, email) = await VerifiedGoogleLogin();
        if (info is null || email is null) return GoogleLoginError(GoogleError);

        var linked = await users.FindByLoginAsync(info.LoginProvider, info.ProviderKey);
        if (linked is not null) return await FinishGoogleLogin(linked, info);

        var existing = await users.FindByEmailAsync(email);
        return GoogleForm(info, email, existing is not null);
    }

    [HttpPost("google/complete"), ValidateAntiForgeryToken, EnableRateLimiting("password-recovery")]
    public async Task<IActionResult> GoogleComplete(string? accountType, string? fullName, string? phone,
        string? terms, string? password)
    {
        var (info, email) = await VerifiedGoogleLogin();
        if (info is null || email is null) return GoogleLoginError(GoogleError);

        // A previously submitted or stale completion form must not relink a signed-in account.
        if (await users.FindByLoginAsync(info.LoginProvider, info.ProviderKey) is not null)
            return GoogleLoginError(GoogleError);

        var existing = await users.FindByEmailAsync(email);
        if (existing is not null)
        {
            if (existing.AccountStatus != "Active" || !Dashboards.ContainsKey(existing.AccountType)
                || !await users.IsInRoleAsync(existing, existing.AccountType) || await users.GetTwoFactorEnabledAsync(existing)
                || string.IsNullOrEmpty(password) || password.Length > 128
                || !(await signIn.CheckPasswordSignInAsync(existing, password, lockoutOnFailure: true)).Succeeded)
                return GoogleForm(info, email, true, "تعذّر ربط الحساب. تحقّق من كلمة مرور وكيل.");

            var linked = await users.AddLoginAsync(existing, info);
            return linked.Succeeded ? await FinishGoogleLogin(existing, info) : GoogleLoginError(GoogleError);
        }

        var role = accountType switch { "client" => "Client", "agent" => "Agent", _ => null };
        var name = fullName?.Trim();
        if (role is null || name is null || name.Length is < 2 or > 90 || terms != "on"
            || !Regex.IsMatch(phone ?? "", @"\A07[789][0-9]{7}\z"))
            return GoogleForm(info, email, false, "تحقق من الاسم ورقم الهاتف ونوع الحساب والموافقة على الشروط.");

        var user = new ApplicationUser
        {
            FullName = name, UserName = email, Email = email, EmailConfirmed = true, PhoneNumber = phone,
            AccountType = role, AgentApprovalStatus = role == "Agent" ? "Pending" : null,
            TermsAcceptedAt = DateTime.UtcNow
        };
        await using var transaction = await db.Database.BeginTransactionAsync();
        if (!(await users.CreateAsync(user)).Succeeded || !(await users.AddToRoleAsync(user, role)).Succeeded
            || !(await users.AddLoginAsync(user, info)).Succeeded)
            return GoogleForm(info, email, false, "تعذّر إنشاء الحساب. حاول مرة أخرى.");

        await transaction.CommitAsync();
        return await FinishGoogleLogin(user, info);
    }

    private async Task<(ExternalLoginInfo? Info, string? Email)> VerifiedGoogleLogin()
    {
        var info = await signIn.GetExternalLoginInfoAsync();
        if (info?.LoginProvider != GoogleDefaults.AuthenticationScheme
            || !bool.TryParse(info.Principal.FindFirstValue("google_email_verified"), out var verified) || !verified)
            return (null, null);

        var email = info.Principal.FindFirstValue(ClaimTypes.Email)?.Trim();
        return email is { Length: > 0 and <= 256 } && new EmailAddressAttribute().IsValid(email)
            ? (info, email) : (null, null);
    }

    private async Task<IActionResult> FinishGoogleLogin(ApplicationUser user, ExternalLoginInfo info)
    {
        if (user.AccountStatus != "Active" || !Dashboards.TryGetValue(user.AccountType, out var destination)
            || !await users.IsInRoleAsync(user, user.AccountType))
            return GoogleLoginError(GoogleError);

        var result = await signIn.ExternalLoginSignInAsync(info.LoginProvider, info.ProviderKey, isPersistent: false);
        return result.Succeeded ? LocalRedirect(destination) : GoogleLoginError(GoogleError);
    }

    private IActionResult GoogleForm(ExternalLoginInfo info, string email, bool existing, string? error = null) =>
        View("GoogleAccount", new GoogleAccountForm(email, info.Principal.FindFirstValue(ClaimTypes.Name) ?? "", existing, error));

    private IActionResult GoogleLoginError(string error)
    {
        TempData["GoogleLoginError"] = error;
        return LocalRedirect(LoginPage);
    }
}
