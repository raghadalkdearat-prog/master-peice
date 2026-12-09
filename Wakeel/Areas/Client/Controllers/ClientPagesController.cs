using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Wakeel.Areas.Client.Controllers;

[Authorize(Roles = "Client")]
[Area("Client")]
public class ClientPagesController : Controller
{
    [HttpGet("/Master-Client-Cycle/master-car/car.html")]
    public IActionResult Car() => View();

    [HttpGet("/Master-Client-Cycle/master-client-dash/client-dash.html")]
    public IActionResult Dashboard() => View();

    [HttpGet("/Master-Client-Cycle/master-creat-request/creat-request.html")]
    public IActionResult CreateRequest() => View();

    [HttpGet("/Master-Client-Cycle/master-daleel/daleel.html")]
    public IActionResult Daleel() => View();

    [HttpGet("/Master-Client-Cycle/master-my-requests/my-requests.html")]
    public IActionResult MyRequests() => View();

    [HttpGet("/Master-Client-Cycle/master-notifications/notifications.html")]
    public IActionResult Notifications() => View();

    [HttpGet("/Master-Client-Cycle/master-payments/payments.html")]
    public IActionResult Payments() => View();

    [HttpGet("/Master-Client-Cycle/master-posted-requests/posted-requests.html")]
    public IActionResult PostedRequests() => View();

    [HttpGet("/Master-Client-Cycle/master-profile-settings/profile.html")]
    public IActionResult Profile() => View();

    [HttpGet("/Master-Client-Cycle/master-property/property.html")]
    public IActionResult Property() => View();

    [HttpGet("/Master-Client-Cycle/master-request-details/request-details.html")]
    public IActionResult RequestDetails() => View();

    [HttpGet("/Master-Client-Cycle/master-Reviews/reviews.html")]
    public IActionResult Reviews() => View();

    [HttpGet("/Master-Client-Cycle/master-Support-Help/support.html")]
    public IActionResult Support() => View();

    [AllowAnonymous]
    [HttpGet("/Master-Client-Cycle/shared/footer.html")]
    public IActionResult Footer() => View();

    [AllowAnonymous]
    [HttpGet("/Master-Client-Cycle/shared/nav.html")]
    public IActionResult Nav() => View();
}
