using System.Security.Claims;
using Core.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/avatar")]
public sealed class AvatarController(
    UserManager<AppUser> userManager,
    IWebHostEnvironment environment) : ControllerBase
{
    private const int MaxAvatarBytes = 2 * 1024 * 1024;
    private static readonly string[] Extensions = [".jpg", ".png", ".webp"];

    [Authorize]
    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(3 * 1024 * 1024)]
    public async Task<IActionResult> Upload([FromForm] IFormFile file, CancellationToken ct)
    {
        if (file is null || file.Length is 0 or > MaxAvatarBytes)
            return BadRequest("Choose an image smaller than 2 MB.");

        var userId = userManager.GetUserId(User);
        if (!Guid.TryParse(userId, out var id))
            return Unauthorized();

        await using var source = file.OpenReadStream();
        var header = new byte[12];
        var read = await source.ReadAsync(header.AsMemory(), ct);
        var extension = ImageExtension(header.AsSpan(0, read));
        if (extension is null)
            return BadRequest("Only valid JPEG, PNG, and WebP images are supported.");

        var folder = AvatarFolder();
        Directory.CreateDirectory(folder);
        var destination = Path.Combine(folder, id.ToString("D") + extension);
        var temporaryFile = Path.Combine(folder, Guid.NewGuid().ToString("N") + ".tmp");

        try
        {
            await using (var output = System.IO.File.Create(temporaryFile))
            {
                await output.WriteAsync(header.AsMemory(0, read), ct);
                await source.CopyToAsync(output, ct);
            }

            System.IO.File.Move(temporaryFile, destination, overwrite: true);
            foreach (var oldExtension in Extensions.Where(ext => ext != extension))
            {
                var oldFile = Path.Combine(folder, id.ToString("D") + oldExtension);
                if (System.IO.File.Exists(oldFile))
                    System.IO.File.Delete(oldFile);
            }
        }
        finally
        {
            if (System.IO.File.Exists(temporaryFile))
                System.IO.File.Delete(temporaryFile);
        }

        return Ok(new
        {
            avatarUrl = $"/api/avatar/{id:D}?v={DateTimeOffset.UtcNow.ToUnixTimeSeconds()}"
        });
    }

    [HttpGet("{userId:guid}")]
    [AllowAnonymous]
    public IActionResult Get(Guid userId)
    {
        foreach (var extension in Extensions)
        {
            var path = Path.Combine(AvatarFolder(), userId.ToString("D") + extension);
            if (System.IO.File.Exists(path))
            {
                var mimeType = extension switch
                {
                    ".jpg" => "image/jpeg",
                    ".png" => "image/png",
                    _ => "image/webp"
                };
                return PhysicalFile(path, mimeType);
            }
        }
        return NotFound();
    }

    private string AvatarFolder() =>
        Path.Combine(environment.ContentRootPath, "data", "avatars");

    private static string? ImageExtension(ReadOnlySpan<byte> bytes)
    {
        if (bytes.Length >= 3 &&
            bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF)
            return ".jpg";

        if (bytes.Length >= 8 &&
            bytes[..8].SequenceEqual(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 }))
            return ".png";

        if (bytes.Length >= 12 &&
            bytes[..4].SequenceEqual("RIFF"u8) &&
            bytes[8..12].SequenceEqual("WEBP"u8))
            return ".webp";

        return null;
    }
}
