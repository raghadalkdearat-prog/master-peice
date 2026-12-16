using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class PaymentAttempt
{
    public long Id { get; set; }

    public long PaymentId { get; set; }

    public string MethodType { get; set; } = null!;

    public string Status { get; set; } = null!;

    public decimal AgentAmount { get; set; }

    [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(19,3)")]
    public decimal? OfficialFees { get; set; }

    public decimal ServiceFee { get; set; }

    public decimal? TotalAmount { get; set; }

    [System.ComponentModel.DataAnnotations.MaxLength(250)]
    public string? MessageId { get; set; }
    [System.ComponentModel.DataAnnotations.MaxLength(250)]
    public string? InstructionId { get; set; }

    public string? ProviderName { get; set; }

    public string? ProviderReference { get; set; }

    [System.ComponentModel.DataAnnotations.Schema.Column(TypeName = "decimal(19,2)")]
    public decimal? ProviderAmount { get; set; }

    [System.ComponentModel.DataAnnotations.MaxLength(180)]
    public string? ProviderRefundReference { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? FinishedAt { get; set; }

    public virtual Payment Payment { get; set; } = null!;
}
