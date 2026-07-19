using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraRental.Api.Controllers;

[ApiController]
[Route("api/equipment")]
[Authorize]
public class EquipmentController : ControllerBase
{
    private readonly IEquipmentService _service;

    public EquipmentController(IEquipmentService service)
    {
        _service = service;
    }

    /// <summary>Danh sách thiết bị — public, hiển thị ở storefront.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<EquipmentDto>>> GetAll(
        [FromQuery] EquipmentStatus? status, [FromQuery] EquipmentCategory? category)
        => Ok(await _service.GetAllAsync(status, category));

    /// <summary>Chi tiết thiết bị — public.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<EquipmentDto>> GetById(int id)
        => Ok(await _service.GetByIdAsync(id));

    /// <summary>Các khoảng ngày đã bị khoá của thiết bị — dùng để chặn ngày trên calendar (public).</summary>
    [HttpGet("{id:int}/booked-dates")]
    [AllowAnonymous]
    public async Task<ActionResult<List<BookedDateRangeDto>>> GetBookedDates(int id)
        => Ok(await _service.GetBookedDatesAsync(id));

    [HttpPost]
    public async Task<ActionResult<EquipmentDto>> Create(EquipmentCreateDto dto)
    {
        var created = await _service.CreateAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<EquipmentDto>> Update(int id, EquipmentUpdateDto dto)
        => Ok(await _service.UpdateAsync(id, dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        return NoContent();
    }
}
