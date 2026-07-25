using CameraRental.Api.Dtos;

namespace CameraRental.Api.Services;

public interface IBlacklistService
{
    Task<List<BlacklistEntryDto>> GetAllAsync();
    Task<BlacklistEntryDto> CreateAsync(BlacklistCreateDto dto);
    Task DeleteAsync(int id);

    /// <summary>Tập hợp SĐT/CCCD trong danh sách cảnh báo — dùng để đối chiếu hàng loạt, tránh N+1.</summary>
    Task<(HashSet<string> Phones, HashSet<string> IdCards)> GetLookupSetsAsync();
}
