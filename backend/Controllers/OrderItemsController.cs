using CameraRental.Api.Dtos;
using CameraRental.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CameraRental.Api.Controllers;

[ApiController]
[Route("api/order-items")]
[Authorize]
public class OrderItemsController : ControllerBase
{
    private readonly IOrderService _service;

    public OrderItemsController(IOrderService service)
    {
        _service = service;
    }

    /// <summary>Giao máy cho khách: item_status → picked_up.</summary>
    [HttpPatch("{id:int}/pickup")]
    public async Task<ActionResult<OrderDto>> Pickup(int id) => Ok(await _service.MarkItemPickedUpAsync(id));

    /// <summary>Nhận lại máy: item_status → returned, cập nhật deposit_status.</summary>
    [HttpPatch("{id:int}/return")]
    public async Task<ActionResult<OrderDto>> Return(int id, ReturnOrderItemRequestDto dto)
        => Ok(await _service.MarkItemReturnedAsync(id, dto));
}
