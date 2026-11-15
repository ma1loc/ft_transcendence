using API.DTOs;
using API.Extensions;
using Core.Entities;
using Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Authorize]
public class NotificationsController(
    INotificationService notificationService,
    UserManager<AppUser> userManager
) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<NotificationDto>>> GetNotifications([FromQuery] bool unreadOnly = false)
    {
        var user = await userManager.GetUserByEmail(User);

        var notifications = unreadOnly
            ? await notificationService.GetUnreadNotificationsAsync(user.Id)
            : await notificationService.GetUserNotificationsAsync(user.Id);

        return Ok(notifications.Select(n => n.ToDto()));
    }

    [HttpGet("unread")]
    public async Task<ActionResult<IReadOnlyList<NotificationDto>>> GetUnreadNotifications()
    {
        var user = await userManager.GetUserByEmail(User);

        var notifications = await notificationService.GetUnreadNotificationsAsync(user.Id);

        return Ok(notifications.Select(n => n.ToDto()));
    }

    [HttpPatch("{id:int}/read")]
    [HttpPut("{id:int}/read")]
    public async Task<ActionResult> MarkAsRead(int id)
    {
        var user = await userManager.GetUserByEmail(User);

        var success = await notificationService.MarkAsReadAsync(id, user.Id);

        if (!success)
            return NotFound();

        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> DeleteNotification(int id)
    {
        var user = await userManager.GetUserByEmail(User);

        var success = await notificationService.DeleteNotificationAsync(id, user.Id);

        if (!success)
            return NotFound();

        return NoContent();
    }
}

