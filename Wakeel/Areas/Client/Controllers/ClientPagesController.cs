using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Client.Controllers;

[Authorize(Roles = "Client")]
[Area("Client")]
public class ClientPagesController : Controller
{
    [HttpGet("/[controller]/[action]")]
    public IActionResult Car() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Dashboard() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult CreateRequest() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Daleel() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult MyRequests() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Notifications() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Payments() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult PostedRequests() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Profile() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Property() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Reviews() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Support() => View();

    [AllowAnonymous]
    [HttpGet("/[controller]/[action]")]
    public IActionResult Footer() => View();

    [AllowAnonymous]
    [HttpGet("/[controller]/[action]")]
    public IActionResult Nav() => View();
}
