using CameraRental.Api.Data;
using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Repositories;

public class AdminRepository : IAdminRepository
{
    private readonly AppDbContext _db;

    public AdminRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<Admin?> GetByUsernameAsync(string username) =>
        _db.Admins.FirstOrDefaultAsync(a => a.Username == username);
}
