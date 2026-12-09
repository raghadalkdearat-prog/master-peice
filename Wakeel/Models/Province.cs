using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Province
{
    public string Id { get; set; } = null!;

    public string Name { get; set; } = null!;

    public virtual ICollection<Department> Departments { get; set; } = new List<Department>();

    public virtual ICollection<Offer> Offers { get; set; } = new List<Offer>();

    public virtual ICollection<Request> Requests { get; set; } = new List<Request>();
}
