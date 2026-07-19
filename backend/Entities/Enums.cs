namespace CameraRental.Api.Entities;

public enum EquipmentCategory
{
    Camera,
    Lens,
    Accessory
}

public enum EquipmentStatus
{
    Available,
    Maintenance,
    Retired
}

public enum PaymentMethod
{
    Qr,
    Cash
}

public enum PaymentStatus
{
    Unpaid,
    Paid,
    Partial
}

public enum DepositStatus
{
    Held,
    Refunded,
    Forfeited
}

public enum OrderStatus
{
    Pending,
    Confirmed,
    Ongoing,
    Completed,
    Cancelled
}

public enum OrderItemStatus
{
    Booked,
    PickedUp,
    Returned,
    Overdue
}

/// <summary>
/// Nguồn khách hàng — admin chọn khi xác nhận đơn (không hiển thị cho khách).
/// </summary>
public enum CustomerSource
{
    Facebook,
    Zalo,
    Referral,
    WalkIn,
    Other
}
