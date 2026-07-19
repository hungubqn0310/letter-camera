using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Repositories;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Services;

public class EquipmentService : IEquipmentService
{
    private readonly IEquipmentRepository _repo;

    public EquipmentService(IEquipmentRepository repo)
    {
        _repo = repo;
    }

    public async Task<List<EquipmentDto>> GetAllAsync(EquipmentStatus? status, EquipmentCategory? category)
    {
        var items = await _repo.GetAllAsync(status, category);
        return items.Select(ToDto).ToList();
    }

    public async Task<EquipmentDto> GetByIdAsync(int id)
    {
        var equipment = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy thiết bị #{id}");
        return ToDto(equipment);
    }

    public async Task<List<BookedDateRangeDto>> GetBookedDatesAsync(int id)
    {
        _ = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy thiết bị #{id}");
        var bookings = await _repo.GetActiveBookingsAsync(id);
        return bookings.Select(b => new BookedDateRangeDto(b.StartDate, b.EndDate)).ToList();
    }

    public async Task<EquipmentDto> CreateAsync(EquipmentCreateDto dto)
    {
        var equipment = new Equipment
        {
            Name = dto.Name,
            Category = dto.Category,
            Brand = dto.Brand,
            Description = dto.Description,
            ImageUrl = dto.ImageUrl,
            PricePerDay = dto.PricePerDay,
            DepositAmount = dto.DepositAmount,
            Status = EquipmentStatus.Available
        };

        await _repo.AddAsync(equipment);
        return ToDto(equipment);
    }

    public async Task<EquipmentDto> UpdateAsync(int id, EquipmentUpdateDto dto)
    {
        var equipment = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy thiết bị #{id}");

        equipment.Name = dto.Name;
        equipment.Category = dto.Category;
        equipment.Brand = dto.Brand;
        equipment.Description = dto.Description;
        equipment.ImageUrl = dto.ImageUrl;
        equipment.PricePerDay = dto.PricePerDay;
        equipment.DepositAmount = dto.DepositAmount;
        equipment.Status = dto.Status;

        await _repo.UpdateAsync(equipment);
        return ToDto(equipment);
    }

    public async Task DeleteAsync(int id)
    {
        var equipment = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy thiết bị #{id}");

        try
        {
            await _repo.DeleteAsync(equipment);
        }
        catch (DbUpdateException)
        {
            throw new ConflictException(
                "Không thể xoá thiết bị đã có lịch sử đặt — hãy chuyển trạng thái sang 'retired' thay vì xoá.");
        }
    }

    private static EquipmentDto ToDto(Equipment e) => new(
        e.Id, e.Name, e.Category, e.Brand, e.Description, e.ImageUrl,
        e.PricePerDay, e.DepositAmount, e.Status, e.CreatedAt);
}
