using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class SupportTicket
{
    public long Id { get; set; }

    public string TicketNumber { get; set; } = null!;

    public string OwnerUserId { get; set; } = null!;

    public long? RequestId { get; set; }

    public string Category { get; set; } = null!;

    public string ReasonCode { get; set; } = null!;

    public string Subject { get; set; } = null!;

    public string Description { get; set; } = null!;

    public string Priority { get; set; } = null!;

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public byte[] RowVersion { get; set; } = null!;

    public virtual ICollection<Message> Messages { get; set; } = new List<Message>();

    public virtual ICollection<Notification> Notifications { get; set; } = new List<Notification>();

    public virtual Request? Request { get; set; }
}
