using CameraRental.Api.Entities;

namespace CameraRental.Api.Repositories;

public interface IOrderRepository
{
    Task<List<Order>> GetAllAsync(OrderStatus? status);

    /// <summary>
    /// Như GetAllAsync nhưng kèm đầy đủ Items/Equipment/Payments cho toàn bộ danh sách trong 1 lượt
    /// (dùng cho màn quản lý đơn admin) — tránh gọi GetByIdAsync lặp lại cho từng đơn (N+1).
    /// </summary>
    Task<List<Order>> GetAllDetailedAsync(OrderStatus? status);

    /// <summary>Bao gồm Customer, Items.Equipment, Payments.</summary>
    Task<Order?> GetByIdAsync(int id);

    /// <summary>
    /// Thêm Order mới (kèm Customer nếu Customer.Id == 0, tức khách mới) trong cùng 1 SaveChanges
    /// để 2 thao tác này atomic với nhau.
    /// </summary>
    Task<Order> CreateOrderAsync(Customer customer, Order order);

    Task<OrderItem?> GetOrderItemByIdAsync(int itemId);

    Task<bool> HasOverlapAsync(int equipmentId, DateOnly start, DateOnly end, int? excludeOrderItemId = null);

    /// <summary>Số đơn đã Hoàn tất (Completed) của khách theo SĐT — dùng cho ưu đãi khách thân thiết.</summary>
    Task<int> CountCompletedOrdersByPhoneAsync(string phone);

    /// <summary>Lưu thay đổi trên các entity đã được track (Order/OrderItem lấy từ GetByIdAsync...).</summary>
    Task SaveChangesAsync();

    /// <summary>Xoá hẳn đơn (kèm cascade Items/Payments) — dùng cho case cần dọn/đền bù, không phải huỷ đơn thường.</summary>
    Task DeleteAsync(Order order);
}
