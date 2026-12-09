using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class CatalogueService
{
    public string Id { get; set; } = null!;

    public string GroupId { get; set; } = null!;

    public string Name { get; set; } = null!;

    public string? SourceUrl { get; set; }

    public DateOnly? VerifiedOn { get; set; }

    public virtual ServiceGroup Group { get; set; } = null!;

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
