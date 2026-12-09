using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Payment
{
    public long Id { get; set; }

    public long RequestId { get; set; }

    public long OfferId { get; set; }

    public decimal AgentAmount { get; set; }

    [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(19,3)")]
    public decimal? OfficialFees { get; set; }


    public decimal ServiceFee { get; set; }

    public decimal? TotalAmount { get; set; }

    public string Currency { get; set; } = null!;

    public string Status { get; set; } = null!;

    public string EntitlementStatus { get; set; } = null!;

    public bool SettlementHold { get; set; }

    public long? PaymentMethodId { get; set; }

    public string? MethodType { get; set; }

    public string? MethodLabel { get; set; }

    public string? MethodBrand { get; set; }

    public string? MethodLastFour { get; set; }

    public string? MethodHolderName { get; set; }

    public string BillReference { get; set; } = null!;

    public string? ReceiptNumber { get; set; }

    public DateTime? PaidAt { get; set; }

    public DateTime? SettledAt { get; set; }

    public string? SettledByUserId { get; set; }

    public DateTime? RefundedAt { get; set; }

    public string? RefundedByUserId { get; set; }

    public string? RefundReason { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public byte[] RowVersion { get; set; } = null!;

    public virtual Offer Offer { get; set; } = null!;

    public virtual ICollection<PaymentAttempt> PaymentAttempts { get; set; } = new List<PaymentAttempt>();

    public virtual PaymentMethod? PaymentMethod { get; set; }

    public virtual Request Request { get; set; } = null!;
}
