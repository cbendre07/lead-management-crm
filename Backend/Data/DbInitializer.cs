using Backend.Models;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(IServiceProvider services, IConfiguration configuration)
    {
        var db = services.GetRequiredService<AppDbContext>();
        await db.Database.EnsureCreatedAsync();
        if (await db.Users.AnyAsync()) return;
        var now = DateTime.UtcNow;
        db.Users.AddRange(new User { Id = Guid.NewGuid(), FullName = "System Admin", Email = configuration["SeedUsers:Admin:Email"] ?? "admin@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword(configuration["SeedUsers:Admin:Password"] ?? "Admin@12345"), Role = "Admin", CreatedAt = now, UpdatedAt = now }, new User { Id = Guid.NewGuid(), FullName = "System Member", Email = configuration["SeedUsers:Member:Email"] ?? "member@example.com", PasswordHash = BCrypt.Net.BCrypt.HashPassword(configuration["SeedUsers:Member:Password"] ?? "Member@12345"), Role = "Member", CreatedAt = now, UpdatedAt = now });
        await db.SaveChangesAsync();
    }
}