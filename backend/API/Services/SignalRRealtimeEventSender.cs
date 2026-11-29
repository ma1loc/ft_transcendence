using Core.Interfaces;
using API.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace API.Services;

public class SignalRRealtimeEventSender(
    IHubContext<RealtimeHub> hubContext,
    ILogger<SignalRRealtimeEventSender> logger
) : IRealtimeEventSender
{
    public async Task SendToUserAsync(
        string userId,
        string eventName,
        object payload,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await hubContext.Clients
                .User(userId)
                .SendCoreAsync(
                    eventName,
                    [payload],
                    cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex,
            "Could not send realtime event {EventName}",
            eventName);

        }
    }

    public async Task SendToAllAsync(
        string eventName, object payload,
        CancellationToken cancellationToken = default)
    {
        try { await hubContext.Clients.All.SendCoreAsync(eventName, [payload], cancellationToken); }
        catch (Exception ex)
        {
            logger.LogWarning(ex,
            "Could not send realtime event {EventName}",
            eventName);
        }
    }

    public async Task SendToGroupAsync(
        string groupName, string eventName, object payload,
        CancellationToken cancellationToken = default)
    {
        try { await hubContext.Clients.Group(groupName).SendCoreAsync(eventName, [payload], cancellationToken); }
        catch (Exception ex)
        {
            logger.LogWarning(ex,
            "Could not send realtime event {EventName}",
            eventName);
        }
    }

}
