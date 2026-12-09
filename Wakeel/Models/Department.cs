using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Department
{
    public string Id { get; set; } = null!;

    public string MinistryId { get; set; } = null!;

    public string GroupId { get; set; } = null!;

    public string? ProvinceId { get; set; }

    public string Name { get; set; } = null!;

    public string Scope { get; set; } = null!;

    public string? SourceUrl { get; set; }

    public DateOnly? VerifiedOn { get; set; }

    public virtual ServiceGroup Group { get; set; } = null!;

    public virtual Ministry Ministry { get; set; } = null!;

    public virtual Province? Province { get; set; }

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
