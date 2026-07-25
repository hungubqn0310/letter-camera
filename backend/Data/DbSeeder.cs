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

        await SeedAdminAsync(db, config);
        await SeedBlacklistAsync(db);
    }

    private static async Task SeedAdminAsync(AppDbContext db, IConfiguration config)
    {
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

    /// <summary>Danh sách khách cần cảnh báo — nguồn chia sẻ từ cộng đồng cho thuê máy ảnh.</summary>
    private static async Task SeedBlacklistAsync(AppDbContext db)
    {
        if (await db.BlacklistEntries.AnyAsync())
        {
            return;
        }

        (string Name, string? IdCard, string? Phone)[] entries =
        [
            ("Nguyễn Trung Đức", "044096001480", "0779444473"),
            ("Nguyễn Văn Quỳnh", "037093011387", "0968786593"),
            ("Nguyễn Hoàng Hà", "001206025594", "0867606758"),
            ("Đinh Thuỷ Phúc Đạt", "001200004704", null),
            ("Nguyễn Quang Huy", "001097011894", "0384664628"),
            ("Lã Sơn Tùng", "035090002500", "0325465789"),
            ("Đào Thị Thu Hà", "033196001577", null),
            ("Bùi Thị Vân", "034199003443", null),
            ("Nguyễn Hoàng Vương", "0422208000219", "0982727868"),
            ("Đỗ Huyền My", "001199002437", "0925668888"),
            ("Lê Thị Thảo", "001197008649", "0359101795"),
            ("Nguyễn Thị Nga", null, "0981451580"),
            ("Hàn Văn Thắng", "038200002977", null),
            ("Phạm Thị Hoan", null, "0904663005"),
            ("Nguyễn Thị Nguyệt", "030301010969", null),
            ("Nguyễn Phúc Tấn", "033204005934", null),
            ("Nguyễn Vũ Đông Xuân", "079303028380", null),
            ("Nguyễn Thị Thuỳ Dương", "035199002274", null),
            ("Phùng Thanh Hải", "001200009513", null),
            ("Ngô Thị Phương Uyên", null, "0975304502")
        ];

        db.BlacklistEntries.AddRange(entries.Select(e => new BlacklistEntry
        {
            Name = e.Name,
            IdCardNumber = e.IdCard,
            Phone = e.Phone,
            Note = "Seed ban đầu — nguồn cộng đồng cho thuê máy ảnh"
        }));

        await db.SaveChangesAsync();
    }
}
