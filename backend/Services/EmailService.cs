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

    private string BuildBody(Order order, bool isBlacklisted)
    {
        const string navy = "#003366";
        const string babyBlue = "#e3eff8";
        const string pageBg = "#f0f7ff";
        const string textMuted = "#64748b";
        const string textInk = "#1e293b";
        const string border = "#e2e8f0";

        var adminOrigin = (_config["Cors:FrontendOrigin"] ?? "").TrimEnd('/');
        var adminLink = string.IsNullOrWhiteSpace(adminOrigin)
            ? null
            : $"{adminOrigin}/admin/orders/{order.Id}";

        var sb = new StringBuilder();
        sb.Append($"<div style=\"background:{pageBg};padding:24px 12px;font-family:Arial,Helvetica,sans-serif;\">");
        sb.Append(
            $"<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" " +
            $"style=\"max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid {border};\">");

        // Header
        sb.Append("<tr><td style=\"background:" + navy + ";padding:20px 28px;\">");
        sb.Append("<span style=\"color:#ffffff;font-size:20px;font-weight:bold;letter-spacing:0.5px;\">📷 LETTER-CAMERA</span>");
        sb.Append("</td></tr>");

        // Body
        sb.Append("<tr><td style=\"padding:28px;\">");
        sb.Append($"<h1 style=\"margin:0 0 18px;font-size:18px;color:{navy};\">Đơn thuê mới</h1>");

        if (isBlacklisted)
        {
            sb.Append(
                "<p style=\"margin:0 0 18px;background:#fee2e2;color:#b91c1c;padding:12px 16px;" +
                "border-radius:8px;font-weight:bold;font-size:14px;\">" +
                "⚠️ Khách này nằm trong danh sách cảnh báo — kiểm tra kỹ trước khi duyệt/giao máy.</p>");
        }

        sb.Append($"<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"font-size:14px;color:{textInk};\">");
        sb.Append(Row("Mã đơn", $"<strong>{order.OrderCode}</strong>", textMuted));
        sb.Append(Row(
            "Khách hàng",
            $"{order.Customer.Name}<br/><span style=\"color:{textMuted};font-size:13px;\">{order.Customer.Phone}</span>",
            textMuted));
        if (!string.IsNullOrWhiteSpace(order.Customer.Email))
        {
            sb.Append(Row("Email khách", order.Customer.Email!, textMuted));
        }
        sb.Append(Row("Thanh toán", PaymentMethodLabel(order.PaymentMethod), textMuted));
        sb.Append("</table>");

        sb.Append($"<div style=\"margin-top:20px;padding:16px;background:{babyBlue};border-radius:8px;\">");
        sb.Append($"<p style=\"margin:0 0 8px;font-weight:bold;color:{navy};font-size:12px;text-transform:uppercase;letter-spacing:0.5px;\">Thiết bị</p>");
        sb.Append("<ul style=\"margin:0;padding-left:18px;list-style:none;\">");
        foreach (var item in order.Items)
        {
            sb.Append("<li style=\"margin-bottom:10px;\">");
            sb.Append($"<div style=\"font-weight:bold;font-size:14px;color:{textInk};\">{item.Equipment.Name}</div>");
            sb.Append(
                $"<div style=\"font-size:13px;color:{textMuted};\">{item.StartDate:dd/MM/yyyy} → {item.EndDate:dd/MM/yyyy}</div>");
            sb.Append(
                $"<div style=\"font-size:14px;color:{textInk};\">{item.Price:N0}đ (cọc {item.Deposit:N0}đ)</div>");
            sb.Append("</li>");
        }
        sb.Append("</ul></div>");

        sb.Append(
            $"<p style=\"margin:20px 0 0;font-size:16px;font-weight:bold;color:{navy};\">" +
            $"Tổng tiền: {order.TotalAmount:N0}đ</p>");

        if (!string.IsNullOrWhiteSpace(order.Note))
        {
            sb.Append($"<p style=\"margin:12px 0 0;font-size:14px;color:{textInk};\"><em>Ghi chú: {order.Note}</em></p>");
        }

        if (adminLink != null)
        {
            sb.Append(
                $"<a href=\"{adminLink}\" style=\"display:inline-block;margin-top:24px;padding:12px 24px;" +
                $"background:{navy};color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;font-size:14px;\">" +
                "Vào trang quản trị →</a>");
        }

        sb.Append("</td></tr>");

        // Footer
        sb.Append(
            $"<tr><td style=\"background:{pageBg};padding:16px 28px;text-align:center;font-size:12px;color:{textMuted};\">" +
            "Letter-Camera · 1096 Đường Láng, Hà Nội · 0355.874.856</td></tr>");

        sb.Append("</table></div>");
        return sb.ToString();

        static string Row(string label, string value, string mutedColor) =>
            $"<tr>" +
            $"<td style=\"padding:6px 0;color:{mutedColor};width:120px;vertical-align:top;\">{label}</td>" +
            $"<td style=\"padding:6px 0;\">{value}</td>" +
            $"</tr>";
    }

    private static string PaymentMethodLabel(PaymentMethod method) => method switch
    {
        PaymentMethod.Qr => "Chuyển khoản (QR)",
        PaymentMethod.Cash => "Tiền mặt",
        _ => method.ToString()
    };
}
