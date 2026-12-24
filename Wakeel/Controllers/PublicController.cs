using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Controllers;

public class PublicController : Controller
{
    [HttpGet("/")]
    public IActionResult Start() => LocalRedirect("/master-landing-page/landing.html" + Request.QueryString);

    [HttpGet("/a3-3-preview/index.html")]
    public IActionResult DemoPreview() => LocalRedirect("/master-landing-page/landing.html");

    [HttpGet("/master-landing-page/landing.html")]
    public IActionResult Landing()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        return View();
    }

    [HttpGet("/about")]
    public IActionResult About()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        ViewData["PublicPage"] = "About";
        return View();
    }

    [HttpGet("/contact")]
    public IActionResult Contact()
    {
        Response.Headers.CacheControl = "no-store";
        ViewData["AccountDashboard"] = AccountDashboard();
        ViewData["PublicPage"] = "Contact";
        return View();
    }

    [HttpGet("/master-login/login.html")]
    public IActionResult Login()
    {
        var dashboard = AccountDashboard();
        if (dashboard is null) return View();
        var next = Request.Query["next"].ToString();
        if (!string.IsNullOrWhiteSpace(next) && !next.StartsWith('/')) next = "/" + next;
        return LocalRedirect(Url.IsLocalUrl(next) ? next : dashboard);
    }

    private string? AccountDashboard() => User.Identity?.IsAuthenticated != true ? null
        : User.IsInRole("Admin") ? "/Master-Admin-Cycle/master-admin-dash/dashboard.html"
        : User.IsInRole("Agent") ? "/Master-Agent-Cycle/master-agent-dash/dashboard.html"
        : User.IsInRole("Client") ? "/Master-Client-Cycle/master-client-dash/client-dash.html" : null;

    [HttpGet("/master-register/register.html")]
    public IActionResult Register() => View();
}
