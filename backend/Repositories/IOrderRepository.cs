using CameraRental.Api.Entities;

namespace CameraRental.Api.Repositories;

public interface IOrderRepository
{
    Task<List<Order>> GetAllAsync(OrderStatus? status);

    /// <summary>Bao gồm Customer, Items.Equipment, Payments.</summary>
    Task<Order?> GetByIdAsync(int id);

    /// <summary>
    /// Thêm Order mới (kèm Customer nếu Customer.Id == 0, tức khách mới) trong cùng 1 SaveChanges
    /// để 2 thao tác này atomic với nhau.
    /// </summary>
    Task<Order> CreateOrderAsync(Customer customer, Order order);

    Task<OrderItem?> GetOrderItemByIdAsync(int itemId);

    Task<bool> HasOverlapAsync(int equipmentId, DateOnly start, DateOnly end, int? excludeOrderItemId = null);

    /// <summary>Lưu thay đổi trên các entity đã được track (Order/OrderItem lấy từ GetByIdAsync...).</summary>
    Task SaveChangesAsync();
}
