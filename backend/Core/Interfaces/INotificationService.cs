using Core.Entities;
using Core.Enums;
namespace Core.Interfaces;

public interface INotificationService
{
    Task<IReadOnlyList<Notification>> GetUserNotificationsAsync(string userId);

    Task<IReadOnlyList<Notification>> GetUnreadNotificationsAsync(string userId);

    Task<bool> MarkAsReadAsync(int notificationId, string userId);

    Task<bool> DeleteNotificationAsync(int notificationId, string userId);

    Task MarkAllAsReadAsync(string userId);

    Task CreateNotificationAsync(string userId, NotificationType type, int? referenceId, string? referenceName);
}