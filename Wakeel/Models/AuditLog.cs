using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class AuditLog
{
    public long Id { get; set; }

    public string? ActorUserId { get; set; }

    public string Action { get; set; } = null!;

    public string EntityName { get; set; } = null!;

    public string RecordId { get; set; } = null!;

    public string Reason { get; set; } = null!;

    public string? BeforeJson { get; set; }

    public string? AfterJson { get; set; }

    public DateTime CreatedAt { get; set; }
}
