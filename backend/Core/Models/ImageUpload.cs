namespace Core.Models;

public record ImageUpload(
    string OriginalName,
    string ContentType,
    long Length,
    Func<Stream> OpenReadStream);
