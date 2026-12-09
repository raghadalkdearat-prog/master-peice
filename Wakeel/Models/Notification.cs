using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Notification
{
    public long Id { get; set; }

    public string RecipientUserId { get; set; } = null!;

    public string? CreatedByUserId { get; set; }

    public long? RequestId { get; set; }

    public long? MessageId { get; set; }
    public long? SupportTicketId { get; set; }

    public string Type { get; set; } = null!;

    public string Title { get; set; } = null!;

    public string Body { get; set; } = null!;

    public DateTime? ReadAt { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Request? Request { get; set; }

    public virtual SupportTicket? SupportTicket { get; set; }
}
