using Microsoft.EntityFrameworkCore;
using Wakeel.Models;

namespace Wakeel.Data;

internal static class CancellationWorkflow
{
    internal const string Requested = "request.cancel-requested";
    internal const string Decided = "request.cancel-decided";
    internal const string BeforePayment = "request.cancel-before-payment";

    internal static async Task<AuditLog?> Pending(ApplicationDbContext db, long id)
    {
        var latest = await db.AuditLogs.Where(a => a.RecordId == id.ToString() &&
            (a.Action == Requested || a.Action == Decided)).OrderByDescending(a => a.Id).FirstOrDefaultAsync();
        return latest?.Action == Requested ? latest : null;
    }
}
