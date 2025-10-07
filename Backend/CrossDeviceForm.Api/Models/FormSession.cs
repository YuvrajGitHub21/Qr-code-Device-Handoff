using System;

namespace CrossDeviceForm.Api.Models;

public class FormSession
{
    public Guid Id { get; set; }
    public string Status { get; set; } = "Draft"; // Draft | Submitted
    public string? ActiveDeviceId { get; set; }
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}
