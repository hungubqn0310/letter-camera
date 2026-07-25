using System.Text;
using CameraRental.Api.Entities;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace CameraRental.Api.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ILogger<EmailService> _logger;
    private readonly IBlacklistService _blacklistService;

    public EmailService(IConfiguration config, ILogger<EmailService> logger, IBlacklistService blacklistService)
    {
        _config = config;
        _logger = logger;
        _blacklistService = blacklistService;
    }

    public async Task SendNewOrderNotificationAsync(Order order)
    {
        var host = _config["Smtp:Host"];
        var portRaw = _config["Smtp:Port"];
        var username = _config["Smtp:Username"];
        var password = _config["Smtp:Password"];
        var fromName = _config["Smtp:FromName"] ?? "Letter-Camera";
        var recipients = (_config["Notification:OrderRecipientEmail"] ?? "")
            .Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToList();

        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(password) || recipients.Count == 0)
        {
            _logger.LogWarning(
                "Bỏ qua gửi email thông báo đơn #{OrderCode} — chưa cấu hình đủ Smtp/Notification.",
                order.OrderCode);
            return;
        }

        var port = int.TryParse(portRaw, out var parsedPort) ? parsedPort : 587;

        var (blacklistPhones, blacklistIdCards) = await _blacklistService.GetLookupSetsAsync();
        var isBlacklisted = blacklistPhones.Contains(order.Customer.Phone) ||
            (order.Customer.IdCardNumber != null && blacklistIdCards.Contains(order.Customer.IdCardNumber));

        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(fromName, username));
            foreach (var recipient in recipients)
            {
                message.To.Add(MailboxAddress.Parse(recipient));
            }
            message.Subject = isBlacklisted
                ? $"⚠️ [CẢNH BÁO] Đơn thuê mới #{order.OrderCode}"
                : $"[Letter-Camera] Đơn thuê mới #{order.OrderCode}";
            message.Body = new TextPart("html") { Text = BuildBody(order, isBlacklisted) };

            using var client = new SmtpClient();
            await client.ConnectAsync(host, port, SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(username, password);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);
        }
        catch (Exception ex)
        {
            // Gửi mail lỗi không được làm hỏng luồng đặt lịch — chỉ log lại để admin kiểm tra sau.
            _logger.LogError(ex, "Gửi email thông báo đơn #{OrderCode} thất bại.", order.OrderCode);
        }
    }

    private static string BuildBody(Order order, bool isBlacklisted)
    {
        var sb = new StringBuilder();
        sb.Append("<h2>Đơn thuê mới</h2>");

        if (isBlacklisted)
        {
            sb.Append(
                "<p style=\"background:#fee2e2;color:#b91c1c;padding:10px 14px;border-radius:8px;font-weight:bold;\">" +
                "⚠️ Khách này nằm trong danh sách cảnh báo — kiểm tra kỹ trước khi duyệt/giao máy.</p>");
        }

        sb.Append($"<p><strong>Mã đơn:</strong> {order.OrderCode}</p>");
        sb.Append($"<p><strong>Khách hàng:</strong> {order.Customer.Name} — {order.Customer.Phone}</p>");
        if (!string.IsNullOrWhiteSpace(order.Customer.Email))
        {
            sb.Append($"<p><strong>Email khách:</strong> {order.Customer.Email}</p>");
        }
        sb.Append($"<p><strong>Hình thức thanh toán:</strong> {PaymentMethodLabel(order.PaymentMethod)}</p>");

        sb.Append("<p><strong>Thiết bị:</strong></p><ul>");
        foreach (var item in order.Items)
        {
            sb.Append(
                $"<li>{item.Equipment.Name} — {item.StartDate:dd/MM/yyyy} → {item.EndDate:dd/MM/yyyy} — " +
                $"{item.Price:N0}đ (cọc {item.Deposit:N0}đ)</li>");
        }
        sb.Append("</ul>");

        sb.Append($"<p><strong>Tổng tiền:</strong> {order.TotalAmount:N0}đ</p>");

        if (!string.IsNullOrWhiteSpace(order.Note))
        {
            sb.Append($"<p><strong>Ghi chú:</strong> {order.Note}</p>");
        }

        sb.Append("<p>Vào trang quản trị để xác nhận đơn.</p>");
        return sb.ToString();
    }

    private static string PaymentMethodLabel(PaymentMethod method) => method switch
    {
        PaymentMethod.Qr => "Chuyển khoản (QR)",
        PaymentMethod.Cash => "Tiền mặt",
        _ => method.ToString()
    };
}
