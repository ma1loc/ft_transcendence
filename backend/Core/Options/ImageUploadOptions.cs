namespace Core.Options;

public sealed class ImageUploadOptions
{
    public const string SectionName = "ImageUpload";

    public long MaxImageSizeBytes { get; set; }
    public long MaxRequestSizeBytes { get; set; }
}
