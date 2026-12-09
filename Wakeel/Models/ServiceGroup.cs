using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class ServiceGroup
{
    public string Id { get; set; } = null!;

    public virtual ICollection<CatalogueService> CatalogueServices { get; set; } = new List<CatalogueService>();

    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();
}
