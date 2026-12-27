using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Agent.Controllers;

[Authorize(Roles = "Agent")]
[Area("Agent")]
public class AgentPagesController : Controller
{
    [HttpGet("/[controller]/[action]")]
    public IActionResult Dashboard() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult MyRequests() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Notifications() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Payments() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Profile() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Requests() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Reviews() => View();

    [HttpGet("/[controller]/[action]")]
    public IActionResult Support() => View();
}
