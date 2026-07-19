namespace CameraRental.Api.Entities;

public class Equipment
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public EquipmentCategory Category { get; set; }
    public string? Brand { get; set; }
    public string? Description { get; set; }
    public string? ImageUrl { get; set; }
    public decimal PricePerDay { get; set; }
    public decimal DepositAmount { get; set; }
    public EquipmentStatus Status { get; set; } = EquipmentStatus.Available;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
