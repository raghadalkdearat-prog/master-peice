using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Offer
{
    public long Id { get; set; }

    public long RequestId { get; set; }

    public string AgentUserId { get; set; } = null!;

    public decimal Price { get; set; }

    [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(19,3)")]
    public decimal? OfficialFees { get; set; }


    public short Days { get; set; }

    public string Notes { get; set; } = null!;

    public string Status { get; set; } = null!;

    public string? WorkProvinceId { get; set; }

    public DateTime? SessionAt { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public byte[] RowVersion { get; set; } = null!;

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();

    public virtual Request Request { get; set; } = null!;

    public virtual Province? WorkProvince { get; set; }
}
