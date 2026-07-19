using CameraRental.Api.Entities;

namespace CameraRental.Api.Services;

public interface IEmailService
{
    Task SendNewOrderNotificationAsync(Order order);
}
