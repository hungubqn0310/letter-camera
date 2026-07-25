using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Repositories;

namespace CameraRental.Api.Services;

public class CustomerService : ICustomerService
{
    private readonly ICustomerRepository _repo;
    private readonly IBlacklistService _blacklistService;

    public CustomerService(ICustomerRepository repo, IBlacklistService blacklistService)
    {
        _repo = repo;
        _blacklistService = blacklistService;
    }

    public async Task<List<CustomerDto>> GetAllAsync()
    {
        var customers = await _repo.GetAllAsync();
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return customers.Select(c => ToDto(c, phones, idCards)).ToList();
    }

    public async Task<CustomerDto> GetByIdAsync(int id)
    {
        var customer = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy khách hàng #{id}");
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToDto(customer, phones, idCards);
    }

    public async Task<CustomerDto> UpdateSourceAsync(int id, UpdateCustomerSourceDto dto)
    {
        var customer = await _repo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy khách hàng #{id}");

        customer.Source = dto.Source;
        await _repo.UpdateAsync(customer);

        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToDto(customer, phones, idCards);
    }

    private static CustomerDto ToDto(Customer c, HashSet<string> blacklistPhones, HashSet<string> blacklistIdCards)
    {
        var isBlacklisted = blacklistPhones.Contains(c.Phone) ||
            (c.IdCardNumber != null && blacklistIdCards.Contains(c.IdCardNumber));

        return new(c.Id, c.Name, c.Phone, c.Email, c.IdCardNumber, c.Note, c.Source, c.CreatedAt, isBlacklisted);
    }
}
