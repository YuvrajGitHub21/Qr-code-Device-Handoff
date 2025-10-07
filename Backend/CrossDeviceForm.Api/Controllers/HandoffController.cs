using System.Security.Cryptography;
using System.Text;
using CrossDeviceForm.Api.Data;
using CrossDeviceForm.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CrossDeviceForm.Api.Controllers;

public record CreateHandoffRequest(Guid SessionId);

[ApiController]
[Route("api/[controller]")]
public class HandoffController : ControllerBase
{
    private readonly AppDbContext _db;
    public HandoffController(AppDbContext db) => _db = db;

    /// <summary>
    /// Create a short-lived handoff token for a session. Use the token to build the QR URL.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateHandoffRequest req)
    {
        // Generate a 32-byte random token (hex)
        var tokenBytes = RandomNumberGenerator.GetBytes(32);
        var token = Convert.ToHexString(tokenBytes).ToLowerInvariant();

        var tokenHashHex = Convert
            .ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)))
            .ToLowerInvariant();

        var rec = new HandoffToken
        {
            TokenHash = tokenHashHex,
            SessionId = req.SessionId,
            ExpiresAt = DateTime.UtcNow.AddMinutes(10),
            Used = false
        };

        _db.HandoffTokens.Add(rec);
        await _db.SaveChangesAsync();

        // You will embed this token into the QR: https://app.example.com/handoff?t=<token>
        return Ok(new { token });
    }

    /// <summary>
    /// Resolve a handoff token into session details and prefilled form data.
    /// </summary>
    [HttpPost("resolve")]
    public async Task<IActionResult> Resolve([FromQuery] string t)
    {
        var tokenHashHex = Convert
            .ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(t)))
            .ToLowerInvariant();

        var rec = await _db.HandoffTokens.FirstOrDefaultAsync(x => x.TokenHash == tokenHashHex);
        if (rec is null || rec.Used || rec.ExpiresAt < DateTime.UtcNow)
            return BadRequest("Invalid or expired token.");

        rec.Used = true; // one-time use
        await _db.SaveChangesAsync();

        var data = await _db.FormData.FindAsync(rec.SessionId);
        var deviceId = Guid.NewGuid().ToString("N");

        return Ok(new
        {
            sessionId = rec.SessionId,
            deviceId,
            formData = new
            {
                data?.Name1, data?.Name2, data?.Name3, data?.Name4, data?.Name5,
                data?.Name6, data?.Name7, data?.Name8, data?.Name9, data?.Name10
            }
        });
    }
}
