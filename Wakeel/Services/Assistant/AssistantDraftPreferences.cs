using System.Globalization;
using System.Text.RegularExpressions;

namespace Wakeel.Services.Assistant;

internal sealed record AssistantDraftPreferences(int? TargetDays, string? Priority, decimal? Budget)
{
    internal static AssistantDraftPreferences Read(string question)
    {
        var text = Regex.Replace(question.ToLowerInvariant(), @"\p{Mn}", "");
        text = string.Concat(text.Select(NormalizeCharacter));

        var days = Find(text, @"(?:المد[ةه](?: المطلوب[ةه])?|مد[ةه] التنفيذ|مهل[ةه] التنفيذ|الفتر[ةه])\s*[:=]?\s*(?:هي\s+)?(?<value>[0-9]+)(?![0-9]|[.,][0-9])(?!\s*(?:دقيق|ساع|اسبوع|شهر|دينار))")
            ?? Find(text, @"خلال\s+(?<value>[0-9]+)\s*(?:ايام|يوم(?:ا)?)(?![\p{L}])");
        var daysValue = int.TryParse(days, NumberStyles.None, CultureInfo.InvariantCulture, out var parsedDays) &&
            parsedDays is >= 1 and <= 365 ? (int?)parsedDays : null;

        var money = Find(text, @"(?:ميزانيتي|الميزاني[ةه](?: المقترح[ةه])?|ب?ميزاني[ةه])\s*[:=]?\s*(?:هي\s+|حدود\s+|بحدود\s+|حوالي\s+|تقريبا\s+|بحد اقصى\s+)?(?<value>[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?)(?![0-9]|[.,][0-9])(?!\s*(?:دولار|يورو|ريال|درهم|usd|eur|\$|€))");
        var budget = decimal.TryParse(money?.Replace(",", ""), NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out var parsedBudget) &&
            parsedBudget is >= 0 and <= 1_000_000 && decimal.Round(parsedBudget, 2) == parsedBudget ? (decimal?)parsedBudget : null;

        var statedPriority = Find(text, @"(?:مستوى\s+)?(?:الاولو[ي]?[ةه]|اولو[ي]?[ةه]|اولويتي)\s*[:=]?\s*(?:هي\s+)?(?<value>عاجل(?:ة)?|مستعجل(?:ة)?|عالي(?:ة)?|مرتفع(?:ة)?|مهم(?:ة)?|عادي(?:ة)?|طبيعي(?:ة)?|urgent|high|normal)(?![\p{L}])");
        var priority = statedPriority switch
        {
            "عاجل" or "عاجلة" or "مستعجل" or "مستعجلة" or "urgent" => "urgent",
            "عالي" or "عالية" or "مرتفع" or "مرتفعة" or "مهم" or "مهمة" or "high" => "high",
            "عادي" or "عادية" or "طبيعي" or "طبيعية" or "normal" => "normal",
            _ => Regex.IsMatch(text, @"(?:الطلب|المعاملة|انا)\s+(?:عاجل(?:ة)?|مستعجل(?:ة)?)(?![\p{L}])") ? "urgent" : null
        };
        return new(daysValue, priority, budget);
    }

    private static string? Find(string text, string pattern)
    {
        var match = Regex.Match(text, pattern);
        return match.Success ? match.Groups["value"].Value : null;
    }

    private static char NormalizeCharacter(char character) => character switch
    {
        >= '٠' and <= '٩' => (char)('0' + character - '٠'),
        >= '۰' and <= '۹' => (char)('0' + character - '۰'),
        'أ' or 'إ' or 'آ' => 'ا',
        '٫' => '.',
        '٬' => ',',
        _ => character
    };
}
