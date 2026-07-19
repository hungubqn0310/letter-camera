using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Data;

/// <summary>
/// Tạo sẵn 1 tài khoản admin nếu bảng Admins đang rỗng, dùng thông tin từ cấu hình
/// (Admin:DefaultUsername / Admin:DefaultPassword) thay vì hard-code trong migration.
/// </summary>
public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IConfiguration config)
    {
        await db.Database.MigrateAsync();

        if (await db.Admins.AnyAsync())
        {
            return;
        }

        var username = config["Admin:DefaultUsername"] ?? "admin";
        var password = config["Admin:DefaultPassword"] ?? "ChangeMe123!";

        db.Admins.Add(new Admin
        {
            Username = username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            CreatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync();
    }
}
