using CameraRental.Api.Dtos;

namespace CameraRental.Api.Services;

public interface ICustomerService
{
    Task<List<CustomerDto>> GetAllAsync();
    Task<CustomerDto> GetByIdAsync(int id);
    Task<CustomerDto> UpdateSourceAsync(int id, UpdateCustomerSourceDto dto);
}
