namespace CameraRental.Api.Services;

/// <summary>
/// Hàng đợi tác vụ nền — dùng cho việc gửi email không chặn phản hồi HTTP, nhưng vẫn đảm bảo
/// chạy trọn vẹn (khác với "fire-and-forget" kiểu `_ = Task.Run(...)` có thể bị cắt ngang khi
/// request kết thúc). Xử lý bởi <see cref="QueuedHostedService"/> chạy suốt vòng đời app.
/// </summary>
public interface IBackgroundTaskQueue
{
    void QueueBackgroundWorkItem(Func<IServiceProvider, CancellationToken, Task> workItem);
    Task<Func<IServiceProvider, CancellationToken, Task>> DequeueAsync(CancellationToken cancellationToken);
}
