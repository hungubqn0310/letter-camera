using CameraRental.Api.Data;
using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Repositories;

public class EquipmentRepository : IEquipmentRepository
{
    private readonly AppDbContext _db;

    public EquipmentRepository(AppDbContext db)
    {
        _db = db;
    }

    public async Task<List<Equipment>> GetAllAsync(EquipmentStatus? status, EquipmentCategory? category)
    {
        var query = _db.Equipment.AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(e => e.Status == status.Value);
        }

        if (category.HasValue)
        {
            query = query.Where(e => e.Category == category.Value);
        }

        return await query.OrderBy(e => e.Name).ToListAsync();
    }

    public Task<Equipment?> GetByIdAsync(int id) =>
        _db.Equipment.FirstOrDefaultAsync(e => e.Id == id);

    public async Task AddAsync(Equipment equipment)
    {
        _db.Equipment.Add(equipment);
        await _db.SaveChangesAsync();
    }

    public async Task UpdateAsync(Equipment equipment)
    {
        _db.Equipment.Update(equipment);
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(Equipment equipment)
    {
        _db.Equipment.Remove(equipment);
        await _db.SaveChangesAsync();
    }

    public Task<List<OrderItem>> GetActiveBookingsAsync(int equipmentId) =>
        _db.OrderItems
            .Where(oi => oi.EquipmentId == equipmentId && oi.Order.Status != OrderStatus.Cancelled)
            .OrderBy(oi => oi.StartDate)
            .ToListAsync();
}
