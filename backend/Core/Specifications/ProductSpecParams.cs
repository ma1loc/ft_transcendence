namespace Core.Specifications;

public class ProductSpecParams
{
    private const int MaxPageSize = 50;

    private int _pageIndex = 1;

    public int PageIndex
    {
        get => _pageIndex;
        set => _pageIndex = Math.Max(1, value);
    }

    private int _pageSize = 6;

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, MaxPageSize);
    }

    private List<string> _brands = [];

    public List<string> Brands
    {
        get => _brands;
        set => _brands = [.. value.SelectMany(b =>
            b.Split(',', StringSplitOptions.RemoveEmptyEntries)
             .Select(x => x.Trim()))];
    }

    private List<string> _types = [];

    public List<string> Types
    {
        get => _types;
        set => _types = [.. value.SelectMany(t =>
            t.Split(',', StringSplitOptions.RemoveEmptyEntries)
             .Select(x => x.Trim()))];
    }

    // Optional seller profile filter. Null means products from all owners.
    public string? OwnerId { get; set; }

    public string? Sort { get; set; }

    private string? _search;

    public string Search
    {
        get => _search ?? "";
        set => _search = value?.Trim().ToLowerInvariant();
    }
}
