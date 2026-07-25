namespace CameraRental.Api.Services;

/// <summary>
/// Chạy suốt vòng đời app, xử lý các tác vụ nền được đưa vào <see cref="IBackgroundTaskQueue"/>
/// (hiện tại: gửi email thông báo đơn mới) — mỗi tác vụ chạy trong 1 DI scope riêng vì scope của
/// request gốc đã bị dispose ngay sau khi trả response.
/// </summary>
public class QueuedHostedService : BackgroundService
{
    private readonly IBackgroundTaskQueue _queue;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<QueuedHostedService> _logger;

    public QueuedHostedService(IBackgroundTaskQueue queue, IServiceScopeFactory scopeFactory, ILogger<QueuedHostedService> logger)
    {
        _queue = queue;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            var workItem = await _queue.DequeueAsync(stoppingToken);

            try
            {
                using var scope = _scopeFactory.CreateScope();
                await workItem(scope.ServiceProvider, stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Tác vụ nền chạy lỗi ngoài dự kiến.");
            }
        }
    }
}
