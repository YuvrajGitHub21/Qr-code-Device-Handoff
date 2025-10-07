using System;

namespace CrossDeviceForm.Api.Models;

public class FormData
{
    public Guid SessionId { get; set; }
    public string? Name1 { get; set; }
    public string? Name2 { get; set; }
    public string? Name3 { get; set; }
    public string? Name4 { get; set; }
    public string? Name5 { get; set; }
    public string? Name6 { get; set; }
    public string? Name7 { get; set; }
    public string? Name8 { get; set; }
    public string? Name9 { get; set; }
    public string? Name10 { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public FormSession? Session { get; set; }
}
