using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Review
{
    public long Id { get; set; }

    public long RequestId { get; set; }

    public byte Rating { get; set; }

    public string Title { get; set; } = null!;

    public string Comment { get; set; } = null!;

    public string Visibility { get; set; } = null!;

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public virtual Request Request { get; set; } = null!;
}
