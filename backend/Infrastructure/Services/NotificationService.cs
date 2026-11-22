using Core.Entities;
using Core.Interfaces;
using Core.Enums;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
namespace Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly StoreContext _context;
    private readonly IRealtimeEventSender eventSender;
    public NotificationService(StoreContext context, IRealtimeEventSender eventSender)
    {
        _context = context;
        this.eventSender = eventSender;
    }

    public async Task CreateNotificationAsync(string userId, NotificationType type, int? referenceId, string? referenceName)
    {
        var notification = new Notification
        {
            UserId = userId,
            Type = type,
            IsRead = false,
            CreatedAt = DateTime.UtcNow,
            ReferenceId = referenceId,
            ReferenceName = referenceName
        };
        
        var Notif = new 
        {
            notification.Id,
            Type = notification.Type.ToString(),
            notification.IsRead,
            notification.CreatedAt,
            notification.ReferenceId,
            notification.ReferenceName
        };
    
        _context.Notifications.Add(notification);
        
        await _context.SaveChangesAsync();

        await eventSender.SendToUserAsync(userId, 
                "ReceivedNotification",
                Notif);
    }

    public async Task<IReadOnlyList<Notification>> GetUserNotificationsAsync(string userId)
    {
        return await _context.Notifications
            .Where(n => n.UserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }

    public async Task<IReadOnlyList<Notification>> GetUnreadNotificationsAsync(string userId)
    {
        return await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }
 
    public async Task<bool> MarkAsReadAsync(int notificationId, string userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);

        if (notification == null)
            return false;

        notification.IsRead = true;
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task MarkAllAsReadAsync(string userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ToListAsync();

        foreach (var notification in notifications)
            notification.IsRead = true;

        await _context.SaveChangesAsync();
    }

    public async Task<bool> DeleteNotificationAsync(int notificationId, string userId)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == userId);

        if (notification == null)
            return false;

        _context.Notifications.Remove(notification);
        await _context.SaveChangesAsync();

        return true;
    }


}