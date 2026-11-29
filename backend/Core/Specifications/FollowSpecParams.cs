namespace Core.Specifications;

// Follow list pagination matches NotificationSpecParams.
public sealed class FollowSpecParams
{
    private int _pageIndex = 1;
    private int _pageSize = 6;

    public int PageIndex
    {
        get => _pageIndex;
        set => _pageIndex = Math.Max(1, value);
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, 50);
    }
}
