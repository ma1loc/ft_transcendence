using System.Text.Json.Serialization;

namespace Core.Entities;

public class Image : BaseEntity
{
    public required string OriginalName { get; set; }
    public required string Url { get; set; }
    public required string ContentType { get; set; }
    public long Size { get; set; }
    public int SortOrder { get; set; }
    public int? ProductId { get; set; }

    // Legacy/seed photos are URL references, not managed uploaded files.
    [JsonIgnore]
    public string? StorageKey { get; set; }
    [JsonIgnore]
    public string? UploadedByUserId { get; set; }
}
