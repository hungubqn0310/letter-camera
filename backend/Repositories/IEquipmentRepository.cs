using CameraRental.Api.Entities;

namespace CameraRental.Api.Repositories;

public interface IEquipmentRepository
{
    Task<List<Equipment>> GetAllAsync(EquipmentStatus? status, EquipmentCategory? category);
    Task<Equipment?> GetByIdAsync(int id);
    Task AddAsync(Equipment equipment);
    Task UpdateAsync(Equipment equipment);
    Task DeleteAsync(Equipment equipment);

    /// <summary>Toàn bộ OrderItem còn hiệu lực (đơn chưa cancelled) của 1 thiết bị, dùng để khoá lịch.</summary>
    Task<List<OrderItem>> GetActiveBookingsAsync(int equipmentId);
}
