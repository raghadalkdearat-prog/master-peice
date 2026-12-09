using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class PaymentMethod
{
    public long Id { get; set; }

    public string UserId { get; set; } = null!;

    public string Brand { get; set; } = null!;

    public string LastFour { get; set; } = null!;

    public string CardholderName { get; set; } = null!;

    public byte ExpiryMonth { get; set; }

    public short ExpiryYear { get; set; }

    public string? ProviderName { get; set; }

    public string? ProviderToken { get; set; }

    public bool IsDefault { get; set; }

    public bool IsActive { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime UpdatedAt { get; set; }

    public virtual ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
