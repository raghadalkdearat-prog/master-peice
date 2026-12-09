using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Controllers;

public class PublicController : Controller
{
    [HttpGet("/")]
    public IActionResult Start() => LocalRedirect("/master-landing-page/landing.html" + Request.QueryString);

    [HttpGet("/a3-3-preview/index.html")]
    public IActionResult DemoPreview() => LocalRedirect("/master-landing-page/landing.html");

    [HttpGet("/master-landing-page/landing.html")]
    public IActionResult Landing() => View();

    [HttpGet("/master-login/login.html")]
    public IActionResult Login() => View();

    [HttpGet("/master-register/register.html")]
    public IActionResult Register() => View();
}
