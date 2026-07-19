namespace CameraRental.Api.Entities;

/// <summary>
/// Chỉ 1 admin duy nhất dùng hệ thống này, nhưng vẫn để dạng bảng để đổi mật khẩu
/// và seed được qua cấu hình thay vì hard-code.
/// </summary>
public class Admin
{
    public int Id { get; set; }
    public string Username { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
