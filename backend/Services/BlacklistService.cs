using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Repositories;

namespace CameraRental.Api.Services;

public class BlacklistService : IBlacklistService
{
    private readonly IBlacklistRepository _repo;

    public BlacklistService(IBlacklistRepository repo)
    {
        _repo = repo;
    }

    public async Task<List<BlacklistEntryDto>> GetAllAsync()
    {
        var entries = await _repo.GetAllAsync();
        return entries.Select(ToDto).ToList();
    }

    public async Task<BlacklistEntryDto> CreateAsync(BlacklistCreateDto dto)
    {
        var entry = new BlacklistEntry
        {
            Name = dto.Name,
            IdCardNumber = string.IsNullOrWhiteSpace(dto.IdCardNumber) ? null : dto.IdCardNumber.Trim(),
            Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim(),
            Note = dto.Note
        };

        await _repo.AddAsync(entry);
        return ToDto(entry);
    }

    public async Task DeleteAsync(int id)
    {
        var entry = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy mục cảnh báo #{id}");
        await _repo.DeleteAsync(entry);
    }

    public async Task<(HashSet<string> Phones, HashSet<string> IdCards)> GetLookupSetsAsync()
    {
        var entries = await _repo.GetAllAsync();
        var phones = entries.Where(e => !string.IsNullOrWhiteSpace(e.Phone)).Select(e => e.Phone!).ToHashSet();
        var idCards = entries.Where(e => !string.IsNullOrWhiteSpace(e.IdCardNumber)).Select(e => e.IdCardNumber!).ToHashSet();
        return (phones, idCards);
    }

    private static BlacklistEntryDto ToDto(BlacklistEntry b) => new(
        b.Id, b.Name, b.IdCardNumber, b.Phone, b.Note, b.CreatedAt);
}
