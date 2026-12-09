using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class AgentService
{
    public string UserId { get; set; } = null!;

    public string ServiceType { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
}
