using Core.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.SignalR;

namespace API.Hubs;

// Public product and seller-page updates are allowed for visitors. All
// private notifications continue to target authenticated user IDs only.
public class RealtimeHub(UserManager<AppUser> userManager) : Hub
{
    private const int MaxSellerPages = 5;
    private static readonly Dictionary<string, int> OnlineTabs = new();
    private static readonly Dictionary<string, HashSet<string>> AdminConnections = new();

    // Called when an administrator is demoted so already-open sockets stop
    // receiving the private Admins group immediately, not only after reload.

    public static IReadOnlyList<string> GetAdminConnections(string userId)
    {
        lock (OnlineTabs)
            return AdminConnections.TryGetValue(userId, out var ids)
                ? ids.ToArray() : [];
    }

    public override async Task OnConnectedAsync()
    {
        // No login required for public product/seller updates. Anonymous
        // visitors are not included in the online presence counters.
        var userId = Context.UserIdentifier;
        if (Context.User?.Identity?.IsAuthenticated != true ||
            string.IsNullOrWhiteSpace(userId))
        {
            await base.OnConnectedAsync();
            return;
        }

        // Online presence is only shared with other signed-in users.
        await Groups.AddToGroupAsync(Context.ConnectionId, "Authenticated");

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
            await Clients.GroupExcept("Authenticated", [Context.ConnectionId])
                .SendAsync("UserIsOnline", userId);

        await Clients.Caller.SendAsync("OnlineUsers", onlineIds);

        var user = await userManager.FindByIdAsync(userId);

        if (user is not null && !user.IsDeleted &&
            await userManager.IsInRoleAsync(user, "Admin"))
        {
            await Groups.AddToGroupAsync(
                Context.ConnectionId, "Admins");

            lock (OnlineTabs)
            {
                if (!AdminConnections.TryGetValue(userId, out var ids))
                    AdminConnections[userId] = ids = new HashSet<string>();

                ids.Add(Context.ConnectionId);
            }

            // Recheck the role because the user might have been
            // demoted while the connection was joining the group.
            var roles = await userManager.GetRolesAsync(user);

            if (!roles.Contains("Admin"))
            {
                await Groups.RemoveFromGroupAsync(
                    Context.ConnectionId, "Admins");

                lock (OnlineTabs)
                {
                    if (AdminConnections.TryGetValue(
                        userId, out var adminIds))
                    {
                        adminIds.Remove(Context.ConnectionId);

                        if (adminIds.Count == 0)
                            AdminConnections.Remove(userId);
                    }
                }
            }
        }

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

                if (AdminConnections.TryGetValue(userId, out var adminIds))
                {
                    adminIds.Remove(Context.ConnectionId);
                    if (adminIds.Count == 0)
                        AdminConnections.Remove(userId);
                }
            }

            if (lastConnection)
                await Clients.Group("Authenticated").SendAsync("UserIsOffline", userId);
        }

        await base.OnDisconnectedAsync(exception);
    }

    // Seller page groups only carry public seller IDs. Anonymous connections
    // may join; they cannot invoke any user or administrator group methods.
    public async Task JoinSellerPage(string sellerId)
    {
        var id = ValidateSellerId(sellerId);
        var pages = SellerPages();

        if (pages.Contains(id))
            return;

        if (pages.Count >= MaxSellerPages)
            throw new HubException("Too many seller pages .");

        pages.Add(id);

        try
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, "seller-" + sellerId);
        }
        catch
        {
            pages.Remove(id);
            throw ;
        }
    }

    public async Task LeaveSellerPage(string sellerId)
    {
        var id = ValidateSellerId(sellerId);
        var pages = SellerPages();
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, "seller-" + sellerId);
        pages.Remove(id);
    }

    private static string ValidateSellerId(string sellerId)
    {
        if (!Guid.TryParse(sellerId, out var id))
            throw new HubException("Invalid seller ID.");

        return id.ToString("D");
    }

    private HashSet<string> SellerPages()
    {
        if (!Context.Items.TryGetValue("sellerPages", out var value)
            || value is not HashSet<string> pages)
        {
            pages = new HashSet<string>();
            Context.Items["sellerPages"] = pages;
        }

        return pages;
    }

}
