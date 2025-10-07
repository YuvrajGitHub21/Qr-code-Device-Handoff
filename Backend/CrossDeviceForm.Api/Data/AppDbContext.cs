using CrossDeviceForm.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CrossDeviceForm.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<FormSession> FormSessions => Set<FormSession>();
    public DbSet<FormData> FormData => Set<FormData>();
    public DbSet<HandoffToken> HandoffTokens => Set<HandoffToken>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<FormSession>().HasKey(x => x.Id);

        b.Entity<FormData>().HasKey(x => x.SessionId);
        b.Entity<FormData>()
            .HasOne(d => d.Session)
            .WithOne()
            .HasForeignKey<FormData>(d => d.SessionId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Entity<HandoffToken>().HasIndex(x => x.TokenHash).IsUnique();
        b.Entity<HandoffToken>()
            .HasOne(x => x.Session)
            .WithMany()
            .HasForeignKey(x => x.SessionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
