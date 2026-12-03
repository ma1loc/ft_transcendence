namespace API.Services;

public interface IProductImportExportService
{
    Task<MemoryStream> ExportAsync(
        string userId,
        string format,
        CancellationToken cancellationToken = default);

    Task<int> ImportAsync(
        Stream zipStream,
        string userId,
        CancellationToken cancellationToken = default);
}
