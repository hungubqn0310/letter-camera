using CameraRental.Api.Entities;

namespace CameraRental.Api.Repositories;

public interface IBlacklistRepository
{
    Task<List<BlacklistEntry>> GetAllAsync();
    Task<BlacklistEntry?> GetByIdAsync(int id);
    Task AddAsync(BlacklistEntry entry);
    Task DeleteAsync(BlacklistEntry entry);
}
