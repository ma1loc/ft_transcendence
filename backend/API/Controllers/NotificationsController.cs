using API.DTOs;
using API.Extensions;
using API.RequestHelpers;
using Core.Entities;
using Core.Interfaces;
using Core.Specifications;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[Authorize]
public class NotificationsController(
    INotificationService notificationService,
    UserManager<AppUser> userManager,
    IGenericRepository<Notification> repository
) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<Pagination<NotificationDto>>> GetNotifications(
        [FromQuery] NotificationSpecParams p)
    {
        var user = await userManager.GetUserByEmail(User);

        var spec = new NotificationSpecification(user.Id, p);
        var items = await repository.ListAsync(spec);
        var count = await repository.CountAsync(spec);

        return Ok(new Pagination<NotificationDto>(
            p.PageIndex,
            p.PageSize,
            count,
            items.Select(n => n.ToDto()).ToList()));
    }

    [HttpPut("read")]
    public async Task<ActionResult> MarkAllAsRead()
    {
        var user = await userManager.GetUserByEmail(User);

        await notificationService.MarkAllAsReadAsync(user.Id);

        return NoContent();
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
