using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraRental.Api.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _service;

    public OrdersController(IOrderService service)
    {
        _service = service;
    }

    /// <summary>Luồng đặt lịch — khách (guest) tạo đơn, không cần đăng nhập.</summary>
    [HttpPost]
    [AllowAnonymous]
    public async Task<ActionResult<OrderPublicDto>> Create(CreateOrderRequestDto dto)
    {
        var created = await _service.CreateOrderAsync(dto);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet]
    public async Task<ActionResult<List<OrderSummaryDto>>> GetAll([FromQuery] OrderStatus? status)
        => Ok(await _service.GetAllAsync(status));

    /// <summary>Danh sách đơn kèm đầy đủ chi tiết — 1 lượt gọi thay vì lặp GetById cho từng đơn.</summary>
    [HttpGet("detailed")]
    public async Task<ActionResult<List<OrderDto>>> GetAllDetailed([FromQuery] OrderStatus? status)
        => Ok(await _service.GetAllDetailedAsync(status));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetById(int id) => Ok(await _service.GetByIdAsync(id));

    /// <summary>Admin xác nhận đã nhận tiền (payment_status) + tuỳ chọn gán nguồn khách.</summary>
    [HttpPatch("{id:int}/payment")]
    public async Task<ActionResult<OrderDto>> ConfirmPayment(int id, ConfirmPaymentRequestDto dto)
        => Ok(await _service.ConfirmPaymentAsync(id, dto));

    /// <summary>Chuyển đơn pending → confirmed.</summary>
    [HttpPatch("{id:int}/confirm")]
    public async Task<ActionResult<OrderDto>> Confirm(int id) => Ok(await _service.ConfirmOrderAsync(id));

    [HttpPatch("{id:int}/cancel")]
    public async Task<ActionResult<OrderDto>> Cancel(int id) => Ok(await _service.CancelOrderAsync(id));

    /// <summary>Xoá hẳn đơn (cascade Items/Payments) — dùng cho case cần dọn dữ liệu/đền bù khách.</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteOrderAsync(id);
        return NoContent();
    }
}
