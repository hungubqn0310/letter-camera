using CameraRental.Api.Dtos;
using CameraRental.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraRental.Api.Controllers;

/// <summary>Danh sách khách cần cảnh báo (scam/bùng đồ) — chỉ admin xem/quản lý.</summary>
[ApiController]
[Route("api/blacklist")]
[Authorize]
public class BlacklistController : ControllerBase
{
    private readonly IBlacklistService _service;

    public BlacklistController(IBlacklistService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<List<BlacklistEntryDto>>> GetAll() => Ok(await _service.GetAllAsync());

    [HttpPost]
    public async Task<ActionResult<BlacklistEntryDto>> Create(BlacklistCreateDto dto)
        => Ok(await _service.CreateAsync(dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return NoContent();
    }
}
