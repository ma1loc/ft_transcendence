using Core.Interfaces;
using API.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace API.Services;

public class SignalRRealtimeEventSender(
    IHubContext<RealtimeHub> hubContext
) : IRealtimeEventSender
{
    public Task SendToUserAsync(
        string userId,
        string eventName,
        object payload,
        CancellationToken cancellationToken = default)
    {
        return hubContext.Clients
            .User(userId)
            .SendCoreAsync(
                eventName,
                [payload],
                cancellationToken);
    }

    public Task SendToAllAsync(
        string eventName, object payload,
        CancellationToken cancellationToken = default) =>
        hubContext.Clients.All.SendCoreAsync(eventName, [payload], cancellationToken);

    public Task SendToGroupAsync(
        string groupName, string eventName, object payload,
        CancellationToken cancellationToken = default) =>
        hubContext.Clients.Group(groupName).SendCoreAsync(eventName, [payload], cancellationToken);
}
