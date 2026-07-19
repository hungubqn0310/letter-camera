namespace CameraRental.Api.Entities;

public class Customer
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string Phone { get; set; } = null!;
    public string? Email { get; set; }
    public string? IdCardNumber { get; set; }
    public string? Note { get; set; }

    /// <summary>
    /// Nguồn khách hàng (facebook/zalo/referral/walk_in/other) — chỉ admin đặt lúc xác nhận đơn,
    /// không hiển thị/khai báo bởi khách. Null nghĩa là chưa được gán.
    /// </summary>
    public CustomerSource? Source { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Order> Orders { get; set; } = new List<Order>();
}
