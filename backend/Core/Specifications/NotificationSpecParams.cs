namespace Core.Specifications;

public class NotificationSpecParams
{
    private const int MaxPageIndex = 100_000;
    private const int MaxPageSize = 50;

    private int _pageIndex = 1;

    public int PageIndex
    {
        get => _pageIndex;
        set => _pageIndex = Math.Clamp(value, 1, MaxPageIndex);
    }

    private int _pageSize = 6;

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, MaxPageSize);
    }

    public bool UnreadOnly { get; set; }
}
