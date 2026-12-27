using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Admin.Controllers;

[Authorize(Roles = "Admin")]
[Area("Admin")]
public class AdminPagesController : Controller
{
    [HttpGet("/[controller]/[action]")]
    public IActionResult Audit() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Dashboard() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Notifications() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Payments() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Requests() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Services() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Settings() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Support() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Users() => View();
}
