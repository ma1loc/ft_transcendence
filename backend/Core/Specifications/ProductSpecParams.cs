using System.Text.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace Core.Specifications;

public class ProductSpecParams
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

    // Accept repeated or comma-separated query values such as ?ids=1,2,999999.
    // Ignore invalid numeric values instead of rejecting the whole request.
    private List<int> _ids = [];

    public List<string> Ids
    {
        get => _ids.Select(id => id.ToString()).ToList();
        set => _ids = (value ?? [])
            .SelectMany(raw => (raw ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries))
            .Select(raw => int.TryParse(raw.Trim(), out var id) ? (int?)id : null)
            .Where(id => id.HasValue)
            .Select(id => id!.Value)
            .Distinct()
            .ToList();
    }

    [JsonIgnore]
    public IReadOnlyList<int> NumericIds => _ids;

    // Optional seller profile filter. Null means products from all owners.
    public string? OwnerId { get; set; }

    public string? Sort { get; set; }

    private string? _search;

    [MaxLength(100, ErrorMessage = "Search term cannot exceed 100 characters.")]
    public string Search
    {
        get => _search ?? "";
        set => _search = value?.Trim().ToLowerInvariant();
    }
}
