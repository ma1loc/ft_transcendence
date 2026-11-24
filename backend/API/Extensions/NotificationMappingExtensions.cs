using API.DTOs;
using Core.Entities;
using Core.Enums;

namespace API.Extensions;

public static class NotificationMappingExtensions
{
    public static NotificationDto ToDto(this Notification notification)
    {
        return new NotificationDto
        {
            Id = notification.Id,
            Type = notification.Type.ToString(),
            IsRead = notification.IsRead,
            CreatedAt = DateTime.SpecifyKind(notification.CreatedAt, DateTimeKind.Utc),
            ReferenceId = notification.ReferenceId,
            ReferenceName = notification.ReferenceName
        };
    }
}

