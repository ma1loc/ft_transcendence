namespace Core.Interfaces;

public interface IRealtimeEventSender
{
    Task SendToUserAsync(
        string userId,
        string eventName,
        object payload,
        CancellationToken cancellationToken = default);
    // Public events: only non-sensitive ids, never a private user/order payload.
    Task SendToAllAsync(
        string eventName, object payload,
        CancellationToken cancellationToken = default);

    Task SendToGroupAsync(
        string groupName, string eventName, object payload,
        CancellationToken cancellationToken = default);

}