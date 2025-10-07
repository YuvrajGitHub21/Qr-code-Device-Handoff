using CrossDeviceForm.Api.Data;
using CrossDeviceForm.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace CrossDeviceForm.Api.Hubs;

public class FormHub : Hub
{
    private readonly AppDbContext _db;
    public FormHub(AppDbContext db) => _db = db;

    private static string Group(Guid sessionId) => $"session:{sessionId}";

    public async Task JoinSession(Guid sessionId, string deviceId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, Group(sessionId));
        // Optional: echo current state
        var data = await _db.FormData.FindAsync(sessionId);
        if (data != null)
        {
            await Clients.Caller.SendAsync("FieldsUpdated", new {
                data.Name1, data.Name2, data.Name3, data.Name4, data.Name5,
                data.Name6, data.Name7, data.Name8, data.Name9, data.Name10
            }, data.UpdatedAt);
        }
    }

    public async Task UpdateFields(Guid sessionId, Dictionary<string, string?> partial)
    {
        var data = await _db.FormData.FindAsync(sessionId);
        if (data is null) return;

        foreach (var kv in partial)
        {
            var prop = typeof(FormData).GetProperty(kv.Key);
            if (prop != null) prop.SetValue(data, kv.Value);
        }
        data.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await Clients.Group(Group(sessionId)).SendAsync("FieldsUpdated", partial, data.UpdatedAt);
    }

    public async Task AnnounceMove(Guid sessionId, string activeDeviceId)
    {
        var s = await _db.FormSessions.FindAsync(sessionId);
        if (s is null) return;
        s.ActiveDeviceId = activeDeviceId;
        s.LastUpdated = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await Clients.Group(Group(sessionId)).SendAsync("HandoffCompleted", activeDeviceId);
    }

    public async Task Submit(Guid sessionId)
    {
        var s = await _db.FormSessions.FindAsync(sessionId);
        var d = await _db.FormData.FindAsync(sessionId);
        if (s is null || d is null) return;

        var all = new[] { d.Name1,d.Name2,d.Name3,d.Name4,d.Name5,d.Name6,d.Name7,d.Name8,d.Name9,d.Name10 };
        if (all.Any(x => string.IsNullOrWhiteSpace(x))) throw new HubException("All fields required.");

        s.Status = "Submitted";
        s.LastUpdated = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await Clients.Group(Group(sessionId)).SendAsync("Submitted");
    }
}
