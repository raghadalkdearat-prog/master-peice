using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Agent.Controllers;

[Authorize(Roles = "Agent")]
[Area("Agent")]
public class AgentPagesController : Controller
{
    [HttpGet("/Master-Agent-Cycle/master-agent-dash/dashboard.html")]
    public IActionResult Dashboard() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-my-requests/my-requests.html")]
    public IActionResult MyRequests() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-notifications/notifications.html")]
    public IActionResult Notifications() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-payments/payments.html")]
    public IActionResult Payments() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-profile-settings/profile.html")]
    public IActionResult Profile() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-request-details/request-details.html")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-requests/requests.html")]
    public IActionResult Requests() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-reviews/reviews.html")]
    public IActionResult Reviews() => View();

    [HttpGet("/Master-Agent-Cycle/master-agent-support/support.html")]
    public IActionResult Support() => View();
}
