namespace Core.Specifications;

// Follow list pagination matches NotificationSpecParams.
public sealed class FollowSpecParams
{
    private const int MaxPageIndex = 100_000;

    private int _pageIndex = 1;
    private int _pageSize = 6;

    public int PageIndex
    {
        get => _pageIndex;
        set => _pageIndex = Math.Clamp(value, 1, MaxPageIndex);
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, 50);
    }
}
