using CameraRental.Api.Dtos;
using CameraRental.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraRental.Api.Controllers;

/// <summary>Toàn bộ endpoint ở đây chỉ dành cho admin — Customer.Source không bao giờ lộ ra public API.</summary>
[ApiController]
[Route("api/customers")]
[Authorize]
public class CustomersController : ControllerBase
{
    private readonly ICustomerService _service;

    public CustomersController(ICustomerService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<CustomerDto>>> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<CustomerDto>> GetById(int id) => Ok(await _service.GetByIdAsync(id));

    /// <summary>Admin gán nguồn khách (facebook/zalo/referral/walk_in/other).</summary>
    [HttpPatch("{id:int}/source")]
    public async Task<ActionResult<CustomerDto>> UpdateSource(int id, UpdateCustomerSourceDto dto)
        => Ok(await _service.UpdateSourceAsync(id, dto));
}
