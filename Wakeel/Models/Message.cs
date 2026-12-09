using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Message
{
    public long Id { get; set; }

    public long? RequestId { get; set; }

    public long? SupportTicketId { get; set; }

    public string? SenderUserId { get; set; }

    public string Kind { get; set; } = null!;

    public string? Body { get; set; }

    public string? TimelineStage { get; set; }

    public long? ReplyToMessageId { get; set; }

    public bool IsAutomatic { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual ICollection<Message> InverseReplyToMessage { get; set; } = new List<Message>();

    public virtual ICollection<MessageRead> MessageReads { get; set; } = new List<MessageRead>();

    public virtual Message? ReplyToMessage { get; set; }

    public virtual Request? Request { get; set; }

    public virtual SupportTicket? SupportTicket { get; set; }
}
