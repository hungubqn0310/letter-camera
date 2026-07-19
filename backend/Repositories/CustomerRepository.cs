using CameraRental.Api.Data;
using CameraRental.Api.Entities;
using Microsoft.EntityFrameworkCore;

namespace CameraRental.Api.Repositories;

public class CustomerRepository : ICustomerRepository
{
    private readonly AppDbContext _db;

    public CustomerRepository(AppDbContext db)
    {
        _db = db;
    }

    public Task<List<Customer>> GetAllAsync() =>
        _db.Customers.OrderByDescending(c => c.CreatedAt).ToListAsync();

    public Task<Customer?> GetByIdAsync(int id) =>
        _db.Customers.FirstOrDefaultAsync(c => c.Id == id);

    public Task<Customer?> GetByPhoneAsync(string phone) =>
        _db.Customers.FirstOrDefaultAsync(c => c.Phone == phone);

    public async Task AddAsync(Customer customer)
    {
        _db.Customers.Add(customer);
        await _db.SaveChangesAsync();
    }

    public async Task UpdateAsync(Customer customer)
    {
        _db.Customers.Update(customer);
        await _db.SaveChangesAsync();
    }
}
