using CameraRental.Api.Data;
using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Repositories;

public class OrderRepository : IOrderRepository
{
    private readonly AppDbContext _db;

    public OrderRepository(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<Order>> GetAllAsync(OrderStatus? status)
    {
        var query = _db.Orders.Include(o => o.Customer).AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(o => o.Status == status.Value);
        }

        return await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
    }

    public async Task<List<Order>> GetAllDetailedAsync(OrderStatus? status)
    {
        var query = _db.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items).ThenInclude(i => i.Equipment)
            .Include(o => o.Payments)
            .AsSplitQuery()
            .AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(o => o.Status == status.Value);
        }

        return await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
    }

    public Task<Order?> GetByIdAsync(int id) =>
        _db.Orders
            .Include(o => o.Customer)
            .Include(o => o.Items).ThenInclude(i => i.Equipment)
            .Include(o => o.Payments)
            .FirstOrDefaultAsync(o => o.Id == id);

    public async Task<Order> CreateOrderAsync(Customer customer, Order order)
    {
        if (customer.Id == 0)
        {
            _db.Customers.Add(customer);
        }

        order.Customer = customer;
        _db.Orders.Add(order);

        await _db.SaveChangesAsync();
        return order;
    }

    public Task<OrderItem?> GetOrderItemByIdAsync(int itemId) =>
        _db.OrderItems
            .Include(oi => oi.Order)
            .Include(oi => oi.Equipment)
            .FirstOrDefaultAsync(oi => oi.Id == itemId);

    public Task<bool> HasOverlapAsync(int equipmentId, DateOnly start, DateOnly end, int? excludeOrderItemId = null)
    {
        var query = _db.OrderItems.Where(oi =>
            oi.EquipmentId == equipmentId &&
            oi.Order.Status != OrderStatus.Cancelled &&
            oi.StartDate <= end && oi.EndDate >= start);

        if (excludeOrderItemId.HasValue)
        {
            query = query.Where(oi => oi.Id != excludeOrderItemId.Value);
        }

        return query.AnyAsync();
    }

    public Task<int> CountCompletedOrdersByPhoneAsync(string phone) =>
        _db.Orders.CountAsync(o => o.Customer.Phone == phone && o.Status == OrderStatus.Completed);

    public Task SaveChangesAsync() => _db.SaveChangesAsync();

    public async Task DeleteAsync(Order order)
    {
        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
    }
}
