using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Repositories;

namespace CameraRental.Api.Services;

public class CustomerService : ICustomerService
{
    private readonly ICustomerRepository _repo;

    public CustomerService(ICustomerRepository repo)
    {
        _repo = repo;
    }

    public async Task<List<CustomerDto>> GetAllAsync()
    {
        var customers = await _repo.GetAllAsync();
        return customers.Select(ToDto).ToList();
    }

    public async Task<CustomerDto> GetByIdAsync(int id)
    {
        var customer = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy khách hàng #{id}");
        return ToDto(customer);
    }

    public async Task<CustomerDto> UpdateSourceAsync(int id, UpdateCustomerSourceDto dto)
    {
        var customer = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy khách hàng #{id}");

        customer.Source = dto.Source;
        await _repo.UpdateAsync(customer);

        return ToDto(customer);
    }

    private static CustomerDto ToDto(Customer c) => new(
        c.Id, c.Name, c.Phone, c.Email, c.IdCardNumber, c.Note, c.Source, c.CreatedAt);
}
