using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Admin.Controllers;

[Authorize(Roles = "Admin")]
[Area("Admin")]
public class AdminPagesController : Controller
{
    [HttpGet("/Master-Admin-Cycle/master-admin-audit/audit.html")]
    public IActionResult Audit() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-dash/dashboard.html")]
    public IActionResult Dashboard() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-notifications/notifications.html")]
    public IActionResult Notifications() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-payments/payments.html")]
    public IActionResult Payments() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-request-details/request-details.html")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-requests/requests.html")]
    public IActionResult Requests() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-services/services.html")]
    public IActionResult Services() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-settings/settings.html")]
    public IActionResult Settings() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-support/support.html")]
    public IActionResult Support() => View();

    [HttpGet("/Master-Admin-Cycle/master-admin-users/users.html")]
    public IActionResult Users() => View();
}
