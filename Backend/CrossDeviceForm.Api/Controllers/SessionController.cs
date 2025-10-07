using CrossDeviceForm.Api.Data;
using CrossDeviceForm.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace CrossDeviceForm.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SessionController : ControllerBase
{
    private readonly AppDbContext _db;
    public SessionController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Create()
    {
        var id = Guid.NewGuid();
        _db.FormSessions.Add(new FormSession { Id = id });
        _db.FormData.Add(new FormData { SessionId = id });
        await _db.SaveChangesAsync();
        return Ok(new { sessionId = id });
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id)
    {
        var d = await _db.FormData.FindAsync(id);
        return d is null ? NotFound() : Ok(d);
    }
}
