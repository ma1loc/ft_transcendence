using API.DTOs;
using Core.Entities;

namespace API.Extensions;

public static class NotificationMappingExtensions
{
    public static NotificationDto ToDto(this Notification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            Message = notification.Message,
            IsRead = notification.IsRead,
            CreatedAt = notification.CreatedAt
        };
    }
}

