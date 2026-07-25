using CameraRental.Api.Data;
using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Repositories;

public class BlacklistRepository : IBlacklistRepository
{
    private readonly AppDbContext _db;

    public BlacklistRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<List<BlacklistEntry>> GetAllAsync() =>
        _db.BlacklistEntries.OrderByDescending(b => b.CreatedAt).ToListAsync();

    public Task<BlacklistEntry?> GetByIdAsync(int id) =>
        _db.BlacklistEntries.FirstOrDefaultAsync(b => b.Id == id);

    public async Task AddAsync(BlacklistEntry entry)
    {
        _db.BlacklistEntries.Add(entry);
        await _db.SaveChangesAsync();
    }

    public async Task DeleteAsync(BlacklistEntry entry)
    {
        _db.BlacklistEntries.Remove(entry);
        await _db.SaveChangesAsync();
    }
}
