using System;

namespace CrossDeviceForm.Api.Models;

public class HandoffToken
{
    public long Id { get; set; }
    public string TokenHash { get; set; } = default!; // 64 hex chars
    public Guid SessionId { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool Used { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public FormSession? Session { get; set; }
}
