using Wakeel.Models;

namespace Wakeel.Data;

internal static class RequestDeadline
{
    internal static DateOnly JordanDate(DateTime utc) => DateOnly.FromDateTime(utc.AddHours(3));

    internal static DateOnly? Effective(Request request) =>
        request.Deadline ?? (request.TargetDays is { } days ? JordanDate(request.CreatedAt).AddDays(days) : null);

    internal static int? DurationDays(Request request) =>
        Effective(request) is { } deadline
            ? Math.Max(0, deadline.DayNumber - JordanDate(request.CreatedAt).DayNumber)
            : null;
}
