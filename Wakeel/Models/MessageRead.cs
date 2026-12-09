using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class MessageRead
{
    public long MessageId { get; set; }

    public string UserId { get; set; } = null!;

    public DateTime ReadAt { get; set; }

    public virtual Message Message { get; set; } = null!;
}
