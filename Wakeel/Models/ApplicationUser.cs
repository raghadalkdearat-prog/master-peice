using Microsoft.AspNetCore.Identity;

namespace Wakeel.Models;

public sealed class ApplicationUser : IdentityUser
{
    public required string FullName { get; set; }
    public required string AccountType { get; set; }
    public string AccountStatus { get; set; } = "Active";
    public string? ProvinceId { get; set; }
    public string? Bio { get; set; }
    public string? ProfileImagePath { get; set; }
    public string? AgentApprovalStatus { get; set; }
    public DateTime? TermsAcceptedAt { get; set; }
    public bool NotifyOffers { get; set; } = true;
    public bool NotifyRequests { get; set; } = true;
    public bool NotifyPayments { get; set; } = true;
    public bool NotifySupport { get; set; } = true;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}
