namespace Core.Interfaces;

public interface IRealtimeEventSender
{
    Task SendToUserAsync(
        string userId,
        string eventName,
        object payload,
        CancellationToken cancellationToken = default);
}