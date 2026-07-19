namespace CameraRental.Api.Entities;

public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public int EquipmentId { get; set; }
    public Equipment Equipment { get; set; } = null!;

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }

    public decimal Price { get; set; }
    public decimal Deposit { get; set; }
    public OrderItemStatus ItemStatus { get; set; } = OrderItemStatus.Booked;
}
