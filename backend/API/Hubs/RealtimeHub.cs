using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs;

[Authorize]
public class RealtimeHub : Hub
{
    // This tracks concurrent browser tabs per user in this API process.
    // All reads and writes happen under the same lock.
    private static readonly Dictionary<string, int> OnlineTabs = new();

    public override async Task OnConnectedAsync()
    {
        var userId = Context.UserIdentifier;
        if (string.IsNullOrWhiteSpace(userId))
        {
            Context.Abort();
            return;
        }

        bool firstConnection;
        string[] onlineIds;
        lock (OnlineTabs)
        {
            OnlineTabs.TryGetValue(userId, out var tabs);
            firstConnection = tabs == 0;
            OnlineTabs[userId] = checked(tabs + 1);
            onlineIds = OnlineTabs.Keys.OrderBy(id => id, StringComparer.Ordinal).ToArray();
        }

        if (firstConnection)
            await Clients.Others.SendAsync("UserIsOnline", userId);

        await Clients.Caller.SendAsync("OnlineUsers", onlineIds);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.UserIdentifier;
        if (!string.IsNullOrWhiteSpace(userId))
        {
            bool lastConnection = false;
            lock (OnlineTabs)
            {
                if (OnlineTabs.TryGetValue(userId, out var tabs))
                {
                    if (tabs <= 1)
                    {
                        OnlineTabs.Remove(userId);
                        lastConnection = true;
                    }
                    else
                        OnlineTabs[userId] = tabs - 1;
                }
            }

            if (lastConnection)
                await Clients.Others.SendAsync("UserIsOffline", userId);
        }

        await base.OnDisconnectedAsync(exception);
    }
}
