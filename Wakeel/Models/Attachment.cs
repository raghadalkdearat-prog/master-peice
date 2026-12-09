using System;
using System.Collections.Generic;

namespace Wakeel.Models;

public partial class Attachment
{
    public long Id { get; set; }

    public long RequestId { get; set; }

    public long? MessageId { get; set; }

    public string UploadedByUserId { get; set; } = null!;

    public string Purpose { get; set; } = null!;

    public string StoragePath { get; set; } = null!;

    public string OriginalFileName { get; set; } = null!;

    public string ContentType { get; set; } = null!;

    public long SizeBytes { get; set; }

    public short SortOrder { get; set; }

    public DateTime CreatedAt { get; set; }

    public virtual Request Request { get; set; } = null!;
}
