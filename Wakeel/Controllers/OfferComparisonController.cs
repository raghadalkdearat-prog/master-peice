using System.Security.Claims;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Wakeel.Data;
using Wakeel.Services.Assistant;

namespace Wakeel.Controllers;

[Authorize(Roles = "Client"), ValidateAntiForgeryToken]
[ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class OfferComparisonController(
    ApplicationDbContext db, OllamaAssistantClient ollama, IMemoryCache cache,
    ILogger<OfferComparisonController> logger) : Controller
{
    private sealed record ComparisonRow(string Id, string Agent, int Days, DateTimeOffset? SessionAt,
        decimal Fees, decimal? OfficialFees, decimal Total, bool TotalIsKnown, string[] Provinces,
        double? Rating, int RatingCount, bool? WithinTime, bool? WithinBudget, bool? CoversProvince,
        string Notes);

    [EnableRateLimiting("offer-comparison")]
    [HttpPost("/workflow/requests/{id:long}/compare-offers")]
    public async Task<IActionResult> Compare(long id, CancellationToken ct, bool basic = false)
    {
        var owner = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var request = await db.Requests.AsNoTracking()
            .SingleOrDefaultAsync(r => r.Id == id && r.ClientUserId == owner && r.DeletedAt == null, ct);
        if (request is null) return NotFound();

        const string unavailable = "المقارنة متاحة للطلبات المنشورة التي لديها عرضان متاحان على الأقل.";
        if (request.Status != "Published" || request.Visibility != "Visible")
            return Conflict(new { ok = false, error = unavailable });

        var now = DateTime.UtcNow;
        var today = RequestDeadline.JordanDate(now);
        var deadline = RequestDeadline.Effective(request);
        var requestedDays = RequestDeadline.DurationDays(request);
        var isSession = request.ServiceType == "Daleel";
        var isMarketing = request.ServiceType is "CarMarketing" or "PropertyMarketing";
        var isTransaction = request.ServiceType == "Transaction";
        var offers = await (
            from o in db.Offers.AsNoTracking()
            join a in db.Users on o.AgentUserId equals a.Id
            where o.RequestId == id && o.Status == "Pending" && a.AccountStatus == "Active"
                && a.AgentApprovalStatus == "Approved" && (!isSession || o.SessionAt > now)
            orderby o.Id
            select new { Offer = o, Agent = a.FullName }).ToListAsync(ct);
        if (offers.Count < 2) return Conflict(new { ok = false, error = unavailable });

        var ids = offers.Select(x => x.Offer.Id).ToArray();
        var coverage = (await db.Set<Models.OfferProvince>().AsNoTracking().Where(p => ids.Contains(p.OfferId))
            .ToListAsync(ct)).ToLookup(p => p.OfferId, p => p.ProvinceId);
        var agents = offers.Select(x => x.Offer.AgentUserId).Distinct().ToArray();
        var ratings = await (
            from v in db.Reviews.AsNoTracking()
            join o in db.Offers on v.RequestId equals o.RequestId
            where v.Visibility == "Visible" && v.Request.Visibility == "Visible" && v.Request.DeletedAt == null
                && v.Request.Status == "Completed" && o.Status == "Accepted" && agents.Contains(o.AgentUserId)
            group v by o.AgentUserId into g
            select new { AgentId = g.Key, Count = g.Count(), Average = g.Average(v => (double)v.Rating) }
        ).ToDictionaryAsync(x => x.AgentId, ct);

        var rows = offers.Select(item =>
        {
            var offer = item.Offer;
            var provinces = coverage[offer.Id].ToArray();
            if (provinces.Length == 0 && offer.WorkProvinceId is { } primary) provinces = [primary];
            ratings.TryGetValue(offer.AgentUserId, out var rating);
            DateTimeOffset? session = offer.SessionAt is { } time
                ? new DateTimeOffset(DateTime.SpecifyKind(time, DateTimeKind.Utc)) : null;
            const decimal platformFee = 1m; // Same fee shown when choosing an offer.
            var total = offer.Price + (offer.OfficialFees ?? 0) + platformFee;
            var known = !isTransaction || offer.OfficialFees.HasValue;
            bool? withinTime = deadline is null ? null : isSession
                ? session is { } slot && DateOnly.FromDateTime(slot.UtcDateTime.AddHours(3)) <= deadline.Value
                : offer.Days <= deadline.Value.DayNumber - today.DayNumber;
            bool? withinBudget = request.Budget is not { } budget ? null
                : total > budget ? false : known ? true : null;
            bool? coversProvince = isMarketing && request.ProvinceId is { } province && provinces.Length > 0
                ? provinces.Contains(province) : null;
            return new ComparisonRow(offer.Id.ToString(), item.Agent, offer.Days, session, offer.Price,
                offer.OfficialFees, total, known, provinces, rating?.Average, rating?.Count ?? 0,
                withinTime, withinBudget, coversProvince, offer.Notes);
        }).ToArray();

        long TimeRank(ComparisonRow row) => isSession ? row.SessionAt?.UtcTicks ?? long.MaxValue : row.Days;
        var ranked = rows.OrderBy(r => r.WithinTime == false || r.WithinBudget == false)
            .ThenBy(r => isMarketing && r.CoversProvince != true)
            .ThenBy(r => r.TotalIsKnown ? 0 : 1);
        var urgency = request.Priority is "Urgent" or "High";
        var ordered = (urgency ? ranked.ThenBy(TimeRank).ThenBy(r => r.Total)
                : ranked.ThenBy(r => r.Total).ThenBy(TimeRank))
            .ThenByDescending(r => r.Rating).ThenByDescending(r => r.RatingCount).ToArray();
        var eligible = ordered.Where(r => r.WithinTime != false && r.WithinBudget != false
            && r.CoversProvince != false).ToArray();
        var candidates = ordered.Take(8).ToArray();
        var choices = candidates.Where(eligible.Contains).Select(r => r.Id).ToArray();
        var requestLines = Lines(request.Description, 4);
        var offerLines = candidates.ToDictionary(r => r.Id, r => Lines(r.Notes, 2));

        var criteria = request.ServiceType switch
        {
            "Transaction" => "وازن بين الميزانية والمهلة والأولوية ونطاق متابعة الوثائق المذكور.",
            "Daleel" => "طابق موعد الجلسة بتوقيت الأردن مع تفضيلات العميل المكتوبة ونطاق الإرشاد.",
            "CarMarketing" => "قارن تغطية المحافظة وفرز المشترين وترتيب المعاينات ومدة الحملة دون ضمان البيع.",
            "PropertyMarketing" => "قارن تغطية موقع العقار وخطة الإعلان وتنظيم المعاينات ومدة الحملة دون ضمان البيع.",
            _ => "قارن مدى ملاءمة العروض لتفاصيل الطلب."
        };
        var payload = JsonSerializer.Serialize(new
        {
            request = new { request.Title, lines = requestLines, request.ServiceType, request.Priority,
                request.Budget, requestedDays, deadline, request.ProvinceId, request.Area,
                request.DurationMinutes, request.CarMake, request.CarModel, request.CarYear,
                request.PropertyKind, request.PropertySize },
            criteria,
            columns = "id, days, sessionLocal, total, totalKnown, provinces, rating, ratingCount, deadlineFit, budgetFit, provinceFit, lines",
            offers = candidates.Select(r => new object?[] { r.Id, r.Days,
                r.SessionAt?.ToOffset(TimeSpan.FromHours(3)), r.Total, r.TotalIsKnown, r.Provinces, r.Rating,
                r.RatingCount, r.WithinTime, r.WithinBudget, r.CoversProvince, offerLines[r.Id] }),
            eligible = choices
        }, JsonSerializerOptions.Web);

        var cacheKey = ("offer-comparison-v3", owner, id, payload);
        OfferComparisonInsight? insight = null;
        if (!basic && choices.Length > 0 && !cache.TryGetValue(cacheKey, out insight))
        {
            try
            {
                using var modelTimeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
                modelTimeout.CancelAfter(TimeSpan.FromSeconds(50));
                insight = await ollama.CompareOffers(payload, choices, modelTimeout.Token);
                cache.Set(cacheKey, insight, TimeSpan.FromMinutes(5));
            }
            catch (Exception ex) when (!ct.IsCancellationRequested &&
                ex is HttpRequestException or OperationCanceledException or JsonException
                    or InvalidOperationException or KeyNotFoundException)
            {
                logger.LogWarning("Ollama comparison unavailable ({FailureType}).", ex.GetType().Name);
            }
        }
        var modelChoice = eligible.FirstOrDefault(r => r.Id == insight?.OfferId);
        var recommended = modelChoice ?? eligible.FirstOrDefault();
        var requestExcerpt = modelChoice is null ? null : LineAt(requestLines, insight!.RequestLine);
        var offerExcerpt = modelChoice is null ? null : LineAt(offerLines[modelChoice.Id], insight!.OfferLine);
        var focus = (modelChoice is null ? null : insight?.Focus) switch
        {
            "session" when isSession => "session",
            "coverage" when modelChoice?.CoversProvince == true => "coverage",
            "rating" when modelChoice?.RatingCount > 0 => "rating",
            "scope" when offerExcerpt is not null => "scope",
            "duration" when !isSession => "duration",
            "price" => "price",
            _ => isSession ? "session" : isMarketing && recommended?.CoversProvince == true
                ? "coverage" : urgency ? "duration" : "price"
        };

        return Json(new { ok = true, value = new
        {
            request.Title, request.ServiceType, request.Priority, request.Budget, requestedDays, request.ProvinceId,
            criteria, recommendedId = recommended?.Id, usedOllama = modelChoice is not null,
            focus, requestExcerpt, offerExcerpt, offers = ordered.Select(r => new
            {
                r.Id, r.Agent, r.Days, r.SessionAt, r.Fees, r.OfficialFees, r.Total, r.TotalIsKnown,
                r.Provinces, r.Rating, r.RatingCount, r.WithinTime, r.WithinBudget, r.CoversProvince
            })
        } });
    }

    private static string[] Lines(string? source, int maximum) => Regex.Split(source ?? "", @"(?<=\.)\s+|[؛،!؟\r\n]+")
        .Select(s => s.Trim()).Where(s => s.Length >= 8 &&
            !s.Contains("://", StringComparison.Ordinal) && !s.Contains('@'))
        .Take(maximum).Select(s => s[..Math.Min(s.Length, 120)]).ToArray();

    private static string? LineAt(string[] lines, int number) =>
        number > 0 && number <= lines.Length ? lines[number - 1] : null;
}
