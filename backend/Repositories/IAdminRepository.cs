using CameraRental.Api.Entities;

namespace CameraRental.Api.Repositories;

public interface IAdminRepository
{
    Task<Admin?> GetByUsernameAsync(string username);
}
