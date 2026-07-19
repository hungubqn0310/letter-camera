namespace CameraRental.Api.Entities;

public class Payment
{
    public int Id { get; set; }

    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    public decimal Amount { get; set; }
    public PaymentMethod Method { get; set; }
    public DateTime ConfirmedByAdminAt { get; set; } = DateTime.UtcNow;
    public string? Note { get; set; }
}
