using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;

namespace CameraRental.Api.Services;

public interface IEquipmentService
{
    Task<List<EquipmentDto>> GetAllAsync(EquipmentStatus? status, EquipmentCategory? category);
    Task<EquipmentDto> GetByIdAsync(int id);
    Task<List<BookedDateRangeDto>> GetBookedDatesAsync(int id);
    Task<EquipmentDto> CreateAsync(EquipmentCreateDto dto);
    Task<EquipmentDto> UpdateAsync(int id, EquipmentUpdateDto dto);
    Task DeleteAsync(int id);
}
