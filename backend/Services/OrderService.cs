using CameraRental.Api.Common;
using CameraRental.Api.Dtos;
using CameraRental.Api.Entities;
using CameraRental.Api.Repositories;
using Microsoft.Extensions.DependencyInjection;

namespace CameraRental.Api.Services;

public class OrderService : IOrderService
{
    // Thuê từ 3 ngày trở lên giảm 15% trên tiền thuê (không áp dụng cho tiền cọc).
    private const int LongRentalDiscountMinDays = 3;
    private const decimal LongRentalDiscountRate = 0.15m;

    // Khách đã hoàn tất từ 5 đơn trở lên (theo SĐT) được giảm thêm 5% vĩnh viễn — cộng dồn với ưu đãi thuê dài ngày.
    private const int LoyaltyMinCompletedOrders = 5;
    private const decimal LoyaltyDiscountRate = 0.05m;

    private readonly IOrderRepository _orderRepo;
    private readonly IEquipmentRepository _equipmentRepo;
    private readonly ICustomerRepository _customerRepo;
    private readonly IEmailService _emailService;
    private readonly IBlacklistService _blacklistService;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OrderService> _logger;

    public OrderService(
        IOrderRepository orderRepo,
        IEquipmentRepository equipmentRepo,
        ICustomerRepository customerRepo,
        IEmailService emailService,
        IBlacklistService blacklistService,
        IServiceScopeFactory scopeFactory,
        ILogger<OrderService> logger)
    {
        _orderRepo = orderRepo;
        _equipmentRepo = equipmentRepo;
        _customerRepo = customerRepo;
        _emailService = emailService;
        _blacklistService = blacklistService;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task<OrderPublicDto> CreateOrderAsync(CreateOrderRequestDto dto)
    {
        var orderItems = new List<OrderItem>();
        var total = 0m;

        var completedOrders = await _orderRepo.CountCompletedOrdersByPhoneAsync(dto.CustomerPhone);
        var isLoyalCustomer = completedOrders >= LoyaltyMinCompletedOrders;

        foreach (var itemReq in dto.Items)
        {
            if (itemReq.EndDate < itemReq.StartDate)
            {
                throw new ArgumentException("Ngày trả phải sau hoặc bằng ngày nhận.");
            }

            var equipment = await _equipmentRepo.GetByIdAsync(itemReq.EquipmentId)
                ?? throw new NotFoundException($"Không tìm thấy thiết bị #{itemReq.EquipmentId}");

            if (equipment.Status != EquipmentStatus.Available)
            {
                throw new ConflictException($"Thiết bị '{equipment.Name}' hiện không sẵn sàng cho thuê.");
            }

            var localOverlap = orderItems.Any(oi =>
                oi.EquipmentId == equipment.Id &&
                oi.StartDate <= itemReq.EndDate &&
                oi.EndDate >= itemReq.StartDate);

            var dbOverlap = await _orderRepo.HasOverlapAsync(equipment.Id, itemReq.StartDate, itemReq.EndDate);

            if (localOverlap || dbOverlap)
            {
                throw new ConflictException($"Thiết bị '{equipment.Name}' đã được đặt trong khoảng ngày đã chọn.");
            }

            var days = Math.Max(1, itemReq.EndDate.DayNumber - itemReq.StartDate.DayNumber + 1);
            var basePrice = equipment.PricePerDay * days;

            var discountRate = 0m;
            if (days >= LongRentalDiscountMinDays) discountRate += LongRentalDiscountRate;
            if (isLoyalCustomer) discountRate += LoyaltyDiscountRate;

            var price = discountRate > 0
                ? Math.Round(basePrice * (1 - discountRate), 0, MidpointRounding.AwayFromZero)
                : basePrice;
            total += price;

            orderItems.Add(new OrderItem
            {
                EquipmentId = equipment.Id,
                Equipment = equipment,
                StartDate = itemReq.StartDate,
                EndDate = itemReq.EndDate,
                Price = price,
                Deposit = equipment.DepositAmount,
                ItemStatus = OrderItemStatus.Booked
            });
        }

        var customer = await _customerRepo.GetByPhoneAsync(dto.CustomerPhone)
            ?? new Customer
            {
                Name = dto.CustomerName,
                Phone = dto.CustomerPhone,
                Email = dto.CustomerEmail
            };

        var order = new Order
        {
            OrderCode = GenerateOrderCode(),
            PaymentMethod = dto.PaymentMethod,
            PaymentStatus = PaymentStatus.Unpaid,
            DepositStatus = DepositStatus.NotCollected,
            TotalAmount = total,
            Note = dto.Note,
            Status = OrderStatus.Pending,
            Items = orderItems
        };

        await _orderRepo.CreateOrderAsync(customer, order);

        // Gửi email chạy nền — không chặn phản hồi cho khách chờ SMTP kết nối/xác thực (có thể mất vài giây).
        // Dùng scope DI riêng vì scope của request sẽ bị dispose ngay sau khi trả response.
        _ = SendNotificationInBackgroundAsync(order);

        return ToPublicDto(order);
    }

    private async Task SendNotificationInBackgroundAsync(Order order)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var emailService = scope.ServiceProvider.GetRequiredService<IEmailService>();
            await emailService.SendNewOrderNotificationAsync(order);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Gửi email nền cho đơn #{OrderCode} thất bại ngoài dự kiến.", order.OrderCode);
        }
    }

    public async Task<List<OrderSummaryDto>> GetAllAsync(OrderStatus? status)
    {
        var orders = await _orderRepo.GetAllAsync(status);
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return orders.Select(o => ToSummaryDto(o, phones, idCards)).ToList();
    }

    public async Task<List<OrderDto>> GetAllDetailedAsync(OrderStatus? status)
    {
        var orders = await _orderRepo.GetAllDetailedAsync(status);
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return orders.Select(o => ToOrderDto(o, phones, idCards)).ToList();
    }

    public async Task<OrderDto> GetByIdAsync(int id)
    {
        var order = await _orderRepo.GetByIdAsync(id) ?? throw new NotFoundException($"Không tìm thấy đơn #{id}");
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(order, phones, idCards);
    }

    public async Task<OrderDto> ConfirmPaymentAsync(int orderId, ConfirmPaymentRequestDto dto)
    {
        var order = await _orderRepo.GetByIdAsync(orderId) ?? throw new NotFoundException($"Không tìm thấy đơn #{orderId}");

        if (order.Status is OrderStatus.Cancelled or OrderStatus.Completed)
        {
            throw new ConflictException("Đơn đã đóng, không thể cập nhật thanh toán.");
        }

        order.PaymentStatus = dto.PaymentStatus;

        if (dto.AmountReceived.HasValue)
        {
            order.Payments.Add(new Payment
            {
                Amount = dto.AmountReceived.Value,
                Method = order.PaymentMethod,
                ConfirmedByAdminAt = DateTime.UtcNow,
                Note = dto.Note
            });
        }

        if (dto.CustomerSource.HasValue)
        {
            order.Customer.Source = dto.CustomerSource.Value;
        }

        await _orderRepo.SaveChangesAsync();
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(order, phones, idCards);
    }

    public async Task<OrderDto> ConfirmOrderAsync(int orderId)
    {
        var order = await _orderRepo.GetByIdAsync(orderId) ?? throw new NotFoundException($"Không tìm thấy đơn #{orderId}");

        if (order.Status != OrderStatus.Pending)
        {
            throw new ConflictException("Chỉ có thể xác nhận đơn đang ở trạng thái pending.");
        }

        if (order.PaymentStatus == PaymentStatus.Unpaid)
        {
            throw new ConflictException("Chưa xác nhận thanh toán — hãy cập nhật payment_status trước khi confirm đơn.");
        }

        order.Status = OrderStatus.Confirmed;
        await _orderRepo.SaveChangesAsync();
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(order, phones, idCards);
    }

    public async Task<OrderDto> MarkItemPickedUpAsync(int itemId)
    {
        var item = await _orderRepo.GetOrderItemByIdAsync(itemId) ?? throw new NotFoundException($"Không tìm thấy item #{itemId}");
        var order = item.Order;

        if (order.Status != OrderStatus.Confirmed && order.Status != OrderStatus.Ongoing)
        {
            throw new ConflictException("Đơn chưa được xác nhận, chưa thể giao máy.");
        }

        if (item.ItemStatus != OrderItemStatus.Booked)
        {
            throw new ConflictException("Thiết bị này đã được giao hoặc đã trả trước đó.");
        }

        item.ItemStatus = OrderItemStatus.PickedUp;

        if (order.Status == OrderStatus.Confirmed)
        {
            order.Status = OrderStatus.Ongoing;
        }

        // Khách tới nhận máy = lúc thực tế đưa cọc, không phải lúc đặt lịch online.
        if (order.DepositStatus == DepositStatus.NotCollected)
        {
            order.DepositStatus = DepositStatus.Held;
        }

        await _orderRepo.SaveChangesAsync();

        var full = await _orderRepo.GetByIdAsync(order.Id) ?? order;
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(full, phones, idCards);
    }

    public async Task<OrderDto> MarkItemReturnedAsync(int itemId, ReturnOrderItemRequestDto dto)
    {
        var item = await _orderRepo.GetOrderItemByIdAsync(itemId) ?? throw new NotFoundException($"Không tìm thấy item #{itemId}");
        var order = item.Order;

        if (item.ItemStatus != OrderItemStatus.PickedUp)
        {
            throw new ConflictException("Chỉ có thể nhận lại thiết bị đã được giao.");
        }

        item.ItemStatus = OrderItemStatus.Returned;
        order.DepositStatus = dto.DepositStatus;

        await _orderRepo.SaveChangesAsync();

        var full = await _orderRepo.GetByIdAsync(order.Id) ?? order;

        if (full.Items.All(i => i.ItemStatus == OrderItemStatus.Returned))
        {
            full.Status = OrderStatus.Completed;
            await _orderRepo.SaveChangesAsync();
        }

        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(full, phones, idCards);
    }

    public async Task<OrderDto> CancelOrderAsync(int orderId)
    {
        var order = await _orderRepo.GetByIdAsync(orderId) ?? throw new NotFoundException($"Không tìm thấy đơn #{orderId}");

        if (order.Status is OrderStatus.Ongoing or OrderStatus.Completed or OrderStatus.Cancelled)
        {
            throw new ConflictException("Không thể hủy đơn ở trạng thái hiện tại.");
        }

        order.Status = OrderStatus.Cancelled;
        await _orderRepo.SaveChangesAsync();
        var (phones, idCards) = await _blacklistService.GetLookupSetsAsync();
        return ToOrderDto(order, phones, idCards);
    }

    private static string GenerateOrderCode() =>
        $"DH{DateTime.UtcNow:yyyyMMddHHmmss}{Random.Shared.Next(100, 999)}";

    private static OrderItemDto ToDto(OrderItem i) => new(
        i.Id, i.EquipmentId, i.Equipment.Name, i.StartDate, i.EndDate, i.Price, i.Deposit, i.ItemStatus);

    private static PaymentDto ToDto(Payment p) => new(p.Id, p.Amount, p.Method, p.ConfirmedByAdminAt, p.Note);

    private static bool IsBlacklisted(Customer c, HashSet<string> blacklistPhones, HashSet<string> blacklistIdCards) =>
        blacklistPhones.Contains(c.Phone) || (c.IdCardNumber != null && blacklistIdCards.Contains(c.IdCardNumber));

    private static CustomerDto ToDto(Customer c, HashSet<string> blacklistPhones, HashSet<string> blacklistIdCards) => new(
        c.Id, c.Name, c.Phone, c.Email, c.IdCardNumber, c.Note, c.Source, c.CreatedAt,
        IsBlacklisted(c, blacklistPhones, blacklistIdCards));

    private static OrderDto ToOrderDto(Order o, HashSet<string> blacklistPhones, HashSet<string> blacklistIdCards) => new(
        o.Id, o.OrderCode, ToDto(o.Customer, blacklistPhones, blacklistIdCards), o.PaymentMethod, o.PaymentStatus, o.DepositStatus,
        o.TotalAmount, o.Note, o.Status, o.CreatedAt,
        o.Items.Select(ToDto).ToList(), o.Payments.Select(ToDto).ToList());

    private static OrderSummaryDto ToSummaryDto(Order o, HashSet<string> blacklistPhones, HashSet<string> blacklistIdCards) => new(
        o.Id, o.OrderCode, o.Customer.Name, o.Customer.Phone, o.TotalAmount, o.Status, o.PaymentStatus, o.CreatedAt,
        IsBlacklisted(o.Customer, blacklistPhones, blacklistIdCards));

    private static OrderPublicDto ToPublicDto(Order o) => new(
        o.Id, o.OrderCode, o.Customer.Name, o.Customer.Phone, o.PaymentMethod, o.TotalAmount, o.Status, o.CreatedAt,
        o.Items.Select(ToDto).ToList());
}
