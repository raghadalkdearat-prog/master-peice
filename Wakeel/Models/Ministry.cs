using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Ministry
{
    public string Id { get; set; } = null!;

    public string Name { get; set; } = null!;

    public string? WebsiteUrl { get; set; }

    public string? SourceUrl { get; set; }

    public DateOnly? VerifiedOn { get; set; }

    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();
}
