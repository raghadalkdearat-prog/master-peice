using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Buyer
{
    public long Id { get; set; }

    public long RequestId { get; set; }

    public string FullName { get; set; } = null!;

    public string PhoneNumber { get; set; } = null!;

    public string Area { get; set; } = null!;

    public decimal AgreedPrice { get; set; }

    public string Status { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime? DecidedAt { get; set; }

    public virtual Request Request { get; set; } = null!;
}
