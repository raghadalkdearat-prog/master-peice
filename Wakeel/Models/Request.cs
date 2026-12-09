using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Request
{
    public long Id { get; set; }

    public string RequestNumber { get; set; } = null!;

    public string ClientUserId { get; set; } = null!;

    public string ServiceType { get; set; } = null!;

    public int? CategoryId { get; set; }

    public string? DepartmentId { get; set; }

    public string? CatalogueServiceId { get; set; }

    public string? ProvinceId { get; set; }

    public string Title { get; set; } = null!;

    public string? Description { get; set; }

    public string Priority { get; set; } = null!;

    public decimal? Budget { get; set; }

    public short? TargetDays { get; set; }

    public DateOnly? Deadline { get; set; }

    public string Status { get; set; } = null!;

    public string Visibility { get; set; } = null!;

    public byte ExecutionStage { get; set; }

    public string? PreviousStatus { get; set; }

    public bool? PreviousSettlementHold { get; set; }

    public DateTime? DeliveredAt { get; set; }
    public long? DeliveryProofId { get; set; }
    public string? DeliveryNote { get; set; }
    public string? DeliveryObjection { get; set; }

    public DateTime? CompletedAt { get; set; }

    public DateTime? DeletedAt { get; set; }

    public string? Area { get; set; }

    public decimal? AskingPrice { get; set; }

    public string? ItemCondition { get; set; }

    public string? CarMake { get; set; }

    public string? CarModel { get; set; }

    public short? CarYear { get; set; }

    public int? Mileage { get; set; }

    public string? Fuel { get; set; }

    public string? PropertyKind { get; set; }

    public decimal? PropertySize { get; set; }

    public string? ApplicationUrl { get; set; }

    public short? DurationMinutes { get; set; }

    public Guid? MeetingRoomId { get; set; }

    public DateTime? MeetingStartedAt { get; set; }

    public DateTime? MeetingEndedAt { get; set; }

    public DateTime? ClientJoinedAt { get; set; }

    public DateTime? AgentJoinedAt { get; set; }

    public DateTime? SessionReminderSentAt { get; set; }

    public string? SaleStage { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public byte[] RowVersion { get; set; } = null!;

    public virtual ICollection<Attachment> Attachments { get; set; } = new List<Attachment>();

    public virtual ICollection<Buyer> Buyers { get; set; } = new List<Buyer>();

    public virtual CatalogueService? CatalogueService { get; set; }

    public virtual ServiceCategory? Category { get; set; }

    public virtual Department? Department { get; set; }

    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();

    public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();

    public virtual ICollection<Offer> Offers { get; set; } = new List<Offer>();

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();

    public virtual Province? Province { get; set; }

    public virtual Review? Review { get; set; }

    public virtual ICollection<SupportTicket> SupportTickets { get; set; } = new List<SupportTicket>();
}
