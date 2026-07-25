namespace CameraRental.Api.Entities;

/// <summary>
/// Danh sách khách cần cảnh báo (nguồn từ cộng đồng cho thuê máy ảnh chia sẻ khách bùng/lừa đảo).
/// Đối chiếu theo Phone và/hoặc IdCardNumber khi hiện thông tin đơn/khách cho admin — chỉ cảnh báo,
/// không tự động chặn đặt lịch.
/// </summary>
public class BlacklistEntry
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string? IdCardNumber { get; set; }
    public string? Phone { get; set; }
    public string? Note { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
