# Product photos and avatars: explanation and project changes

The backend supports uploading product photos and user avatars. Both features
share one file storage service and one `Images` table. This document explains
the implementation added in commit **`e669b3f`** (`Devops: upload images in
product, and avatar`), its effect on the project, and how to test it.
The changes described here already exist in the project;
this documentation update does not implement additional upload behavior.

## How an upload works

```mermaid
flowchart TD
    Request[Client: multipart/form-data] --> Controller[ProductsController or AccountController]
    Controller --> Service[ProductService or AvatarService]
    Service --> Storage[Shared ImageService]
    Storage --> Disk[Image bytes: upload directory]
    Storage --> Metadata[Unsaved Image metadata]
    Metadata --> Service
    Service --> Database[Shared EF context: save metadata and relationships]
    Database --> Response[JSON containing image URL]
    Response --> Download[Separate GET /api/images/filename]
    Download --> Disk
```

1. The authenticated client sends file bytes using `multipart/form-data`.
   Product forms use `Images` for multiple files; avatar forms use `Image`.
2. ASP.NET binds the files as `IFormFile`. The controller maps these into
   `ImageUpload` inputs containing the name, MIME type, length, and a stream
   factory. Core does not depend on ASP.NET's file type.
3. The feature service checks product ownership or loads the current user.
   The owner/uploader ID comes from authentication, never from the form.
4. `ImageService` validates the size and filename, identifies JPEG, PNG, GIF,
   or WebP from header bytes, and checks the supplied MIME type matches.
   This signature check does not fully decode the image.
5. It generates a GUID filename with the detected extension and copies the
   bytes to disk in chunks, checking the actual size while copying.
6. It returns an `Image` entity. The calling service saves that metadata and
   its product/user relationship together through the existing EF context.
7. The response contains a relative URL such as `/api/images/<guid>.png`.
   Static file middleware serves the bytes when that URL is requested.

SQL Server stores metadata, not the file bytes. `StorageKey` and
`UploadedByUserId` are internal metadata excluded from JSON. File URLs are
public; uploads and changes require authentication.

## Product and avatar behavior

| Behavior | Product photos | Avatar |
| --- | --- | --- |
| Upload endpoint | `POST /api/products` | `PUT /api/account/avatar` |
| Update endpoint | `PUT /api/products/{id}` | Same PUT replaces the current avatar |
| File form field | Repeat `Images` | One `Image` |
| Relationship | `Product.Images`, using `Image.ProductId` | `AppUser.AvatarImageId` references `Images.Id`; image `ProductId` is null |
| Count | 1–5 images after each write | Zero or one avatar |
| Change authorization | Product owner | Authenticated user's own avatar |
| Removal | `RemoveImageIds` during PUT; deleting the product removes all its images | `DELETE /api/account/avatar` |
| Ordering | `ImageOrder` lists every retained image ID once; new files are appended | Not applicable |
| Read metadata | Product GET endpoints return ordered `images` | `GET /api/account/user-info` returns `avatar` or null |

A product PUT requires all ordinary product fields, even when only changing
photos. Product writes invalidate the product cache. Avatar saves change the
Identity concurrency stamp to detect overlapping user updates. An unhandled
concurrency failure currently returns `500`, not `409`.

The services save new files before committing metadata. If an upload or
database save throws, they attempt to clean up newly created files. They delete
old files only after database changes succeed. SQL and disk do not share a
transaction: a process crash or logged file-deletion error can leave unused files.

## What changed in the project

Paths below are relative to the repository root. The feature-specific guides
contain the full file inventories.

| Area and files | Change and reason |
| --- | --- |
| `backend/Core/Entities/Image.cs`, `Product.cs`, `AppUser.cs` | Introduced shared image metadata, replaced the single product `PictureUrl` with `Images`, and added the nullable user avatar relationship |
| `backend/Core/Models/ImageUpload.cs`, `ProductInput.cs`, `Interfaces/IImageService.cs`, `Options/ImageUploadOptions.cs` | Defined reusable inputs, storage contract, and configurable limits |
| `backend/Infrastructure/Services/ImageService.cs` | Added shared validation, generated filenames, streamed disk writes, URL creation, and physical deletion |
| `backend/API/Services/ProductService.cs`, `AvatarService.cs`, and their interfaces | Added feature rules and coordination of file storage, database changes, and cleanup |
| Product/account controllers, upload DTOs, and `ProductMappingExtensions.cs` | Accepted multipart requests, mapped file inputs, and exposed avatar endpoints |
| `ClaimsPrincipalExtensions.cs` | Included avatar metadata when loading current user information |
| `StoreContext.cs` and entity configurations | Added `Images`, relationships, indexes, product image auto-inclusion, and product-image cascade deletion |
| `20261113175002_ProductImages` migration | Created `Images`, copied old non-empty `PictureUrl` values into image records, then dropped `PictureUrl` |
| `20261114223300_AddUserAvatar` migration | Added nullable `AspNetUsers.AvatarImageId`, its index and foreign key; existing users start without avatars |
| Seed product JSON | Changed initial products to use image collections |
| `CartController.cs`, `IntegrationProductsController.cs`, product cache helper | Used the first image for cart snapshots, reused product reads for API-key clients, and separated the new cache payload shape with `products:images` keys |
| Exception middleware and Core exceptions | Mapped validation, authentication, ownership, and missing-resource errors to HTTP responses |
| `Program.cs`, `appsettings.json` | Registered services, configured request limits and storage, and served `/api/images` |
| API Dockerfile, `docker-compose.yml`, nginx configuration | Created a writable upload directory, mounted persistent storage, and allowed upload requests through the proxy |
| Git/Docker ignore files and `API.csproj` | Excluded runtime uploads from source control, build contexts, and published application content |

Imported/seed image references have no managed `StorageKey`. Deleting their
metadata does not delete external files. The product migration preserves old
photo URLs; it does not download them into the upload volume.

## Storage and limits

| Setting | Current behavior |
| --- | --- |
| `ImageUpload:MaxImageSizeBytes` | 5,242,880 bytes (5 MiB) per file |
| `ImageUpload:MaxRequestSizeBytes` | 31,457,280 bytes (30 MiB); configured for Kestrel and multipart sections |
| nginx `client_max_body_size` | `30m` whole-request cap |
| `ImageStorage:Path` | Defaults to `uploads` relative to the API content root |
| Compose override | `ImageStorage__Path=/app/uploads` |
| Persistent volume | `image-uploads` mounted at `/app/uploads` |

The whole request includes form fields and multipart overhead. Back up both
SQL data and the image volume to preserve metadata and files. The avatar
feature reuses this configuration without separate avatar storage or limits.

## Frontend integration still required

The upload feature changed backend code; it did not connect Angular upload UI.

- `client/src/app/shared/models/product.ts` still expects `pictureUrl`, while
  the API now returns `images[]`. Update the model and product displays to use
  `images[0]?.url` and the gallery list.
- The frontend `User` model does not yet contain avatar metadata.
- Profile upload/remove buttons have no file input or request handlers. The
  current avatar component displays initials.
- Wire file selection to `FormData` and send it through `HttpClient`. Let the
  browser set the multipart boundary; do not manually set `Content-Type`.
- After a successful avatar upload/removal, refresh current-user state and
  display `avatar.url` or the initials fallback. Resolve relative image URLs
  against the API origin when the frontend runs on a different origin.

## How to test

Use [the repeatable curl walkthrough](image-upload-testing.md) for startup,
authentication, product creation/reordering/replacement, avatar replacement,
validation, file downloads, persistence, and cleanup checks.

For Swagger instructions and deeper code explanations, see:

- [Product image implementation and Swagger checklist](product-image-uploads.md).
- [Avatar implementation and Swagger checklist](avatar-image-uploads.md).

The walkthrough documents expected results. It is not a claim that those checks
were rerun during this documentation update. The avatar guide retains a
separately identified historical live-check record.
