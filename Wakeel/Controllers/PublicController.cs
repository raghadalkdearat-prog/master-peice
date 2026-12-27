using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using System.Net;
using System.Net.Mail;

namespace Wakeel.Controllers;

public class PublicController : Controller
{
    [HttpGet("/")]
    public IActionResult Start() => LocalRedirect("/Public/Landing" + Request.QueryString);

    [HttpGet("/a3-3-preview/index.html")]
    public IActionResult DemoPreview() => LocalRedirect("/Public/Landing");

    [HttpGet("/[controller]/[action]")]
    public IActionResult Landing()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        return View();
    }

    [HttpGet("/[controller]/[action]")]
    public IActionResult About()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        ViewData["PublicPage"] = "About";
        return View();
    }

    [HttpGet("/[controller]/[action]")]
    public IActionResult Contact()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        ViewData["PublicPage"] = "Contact";
        return View();
    }

    [HttpGet("/[controller]/[action]")]
    public IActionResult Login()
    {
        var dashboard = AccountDashboard();
        if (dashboard is null) return View();
        var next = Request.Query["next"].ToString();
        if (!string.IsNullOrWhiteSpace(next) && !next.StartsWith('/')) next = "/" + next;
        return LocalRedirect(Url.IsLocalUrl(next) ? next : dashboard);
    }

    [HttpPost("/Public/Contact")]
    [ValidateAntiForgeryToken]
    [EnableRateLimiting("public-contact")]
    [RequestSizeLimit(32768)]
    public async Task<IActionResult> SendContact(
        [FromForm] string? name, [FromForm] string? email, [FromForm] string? message,
        [FromServices] IConfiguration configuration, [FromServices] ILogger<PublicController> logger,
        CancellationToken cancellationToken)
    {
        name = name?.Trim();
        email = email?.Trim();
        message = message?.Trim();

        if (name is null || name.Length is 0 or > 100 ||
            message is null || message.Length is 0 or > 1500 ||
            email is null || email.Length is 0 or > 254 ||
            !MailAddress.TryCreate(email, out var replyTo) || replyTo.Address != email)
            return BadRequest();

        var settings = configuration.GetSection("PasswordRecovery");
        var host = settings["SmtpHost"];
        var sender = settings["FromAddress"] ?? settings["Username"];
        if (string.IsNullOrWhiteSpace(host) || !MailAddress.TryCreate(sender, out var from))
            return StatusCode(StatusCodes.Status503ServiceUnavailable);

        using var mail = new MailMessage(from, new MailAddress("wakeel.support.U@gmail.com"))
        {
            Subject = "استفسار عبر موقع وكيل",
            Body = $"الاسم: {name}\r\nالبريد الإلكتروني: {email}\r\n\r\n{message}"
        };
        mail.ReplyToList.Add(replyTo);

        using var smtp = new SmtpClient(host, settings.GetValue("SmtpPort", 587))
        {
            EnableSsl = true
        };
        if (settings["Username"] is { Length: > 0 } username)
            smtp.Credentials = new NetworkCredential(username, settings["Password"]);

        try
        {
            await smtp.SendMailAsync(mail, cancellationToken);
            return NoContent();
        }
        catch (Exception exception) when (exception is SmtpException or InvalidOperationException)
        {
            logger.LogWarning("Public contact delivery failed ({ErrorType}).", exception.GetType().Name);
            return StatusCode(StatusCodes.Status503ServiceUnavailable);
        }
    }

    private string? AccountDashboard() => User.Identity?.IsAuthenticated != true ? null
        : User.IsInRole("Admin") ? "/AdminPages/Dashboard"
        : User.IsInRole("Agent") ? "/AgentPages/Dashboard"
        : User.IsInRole("Client") ? "/ClientPages/Dashboard" : null;

    [HttpGet("/[controller]/[action]")]
    public IActionResult Register() => View();
}
