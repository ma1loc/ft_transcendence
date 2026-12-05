# 08 — Product images, avatars, and file management

[Presentation](../ROLE_E_PRESENTATION.md) · Previous: [API protection](07-api-protection-and-docs.md) · Next: [Recovery](09-backups-and-recovery.md)

## Presentation message

“I implemented a shared image-storage flow and connected it to product photos and avatars, including validation, ownership, metadata, persistence, and cleanup when an operation fails.”

The focused implementation commit is `e669b3fa` (15 November). It touches controllers, services, Core contracts, image entities/options, EF mappings/migrations, deployment configuration, and guides. Later team changes extended these files; the explanation below describes current behavior.

## Separate file bytes from metadata

| Stored in SQL Server | Stored in the upload volume |
| --- | --- |
| `Image` record: original name, generated storage key, URL, content type, size, uploader, product relationship, sort order | Actual JPEG/PNG/GIF/WebP bytes under `/app/uploads` |
| Product image relationships and user avatar reference | Files named with generated GUID keys |

The API mounts `image-uploads` at `/app/uploads`. The metadata makes files manageable and associates them with owners; the volume keeps bytes across API replacement. Both must be recovered to restore a complete image feature.

## Follow one product upload

```mermaid
sequenceDiagram
    participant B as Browser
    participant C as ProductsController
    participant P as ProductService
    participant I as ImageService
    participant V as Upload volume
    participant D as SQL Server
    B->>C: Authenticated multipart request
    C->>P: ProductInput + current user ID
    P->>P: Validate product and image count
    P->>I: Save each ImageUpload
    I->>I: Check size, name, signature and content type
    I->>V: Stream to generated storage key
    I-->>P: Image metadata
    P->>D: Save product and image records
    P-->>B: Product with image URLs
    B->>C: GET /api/images/generated-key
    C-->>B: Static middleware serves stored bytes
```

The last image GET is handled by the API's static-file middleware, not a product-controller action; the diagram groups the API entry point for readability.

## The shared storage service

[ImageService.cs](../../backend/Infrastructure/Services/ImageService.cs) implements [IImageService](../../backend/Core/Interfaces/IImageService.cs), receiving an [ImageUpload](../../backend/Core/Models/ImageUpload.cs) stream descriptor instead of an ASP.NET `IFormFile`. That keeps the Core contract independent of HTTP upload types.

Its save path:

1. Require an uploader ID and a positive declared size within the configured limit.
2. Strip path components from the supplied filename and enforce its length.
3. Read the header and recognize JPEG, PNG, GIF, or WebP signatures.
4. Require the declared MIME type to match the detected format.
5. Generate a GUID-based storage name using the detected extension.
6. Create a new file, stream asynchronously, enforce the actual byte limit, and check final size against the declared length.
7. Return metadata with `/api/images/{storageKey}`.
8. Delete a partially created file if saving fails.

Header checks are format checks, not full image decoding or malware scanning. The implementation does not promise to sanitize every possible image payload. Uploaded image URLs are publicly readable through static serving; authorization controls modification of the associated product/avatar.

Deletion checks that a managed key is a simple GUID filename with an allowed extension. It refuses malformed keys and logs I/O cleanup failures. `OpenReadAsync`, used by later export integration, checks managed keys and missing files before opening stored content.

## Product rules

[ProductService.cs](../../backend/API/Services/ProductService.cs) requires an authenticated owner for writes. Product creation validates details and allows between 1 and `Product.MaxImages` (currently 5) images. Updates verify ownership, require removed image IDs to belong to the product, and validate any requested retained-image order.

New files are written before database persistence. If persistence fails, newly uploaded files are deleted. Old files removed from the metadata are deleted after the database update succeeds. This is compensating cleanup across SQL and filesystem storage, not one distributed transaction. Cleanup can fail and produce a warning; the code does not guarantee zero orphan files under every failure.

Successful mutations invalidate product cache references and current services publish real-time/notification events. Those shared product services now contain team functionality beyond the original upload change.

## Avatar replacement and deletion

`PUT /api/account/avatar` accepts multipart data and calls [AvatarService](../../backend/API/Services/AvatarService.cs). It loads the current user's avatar, verifies ownership and that the image is not attached to a product, writes the new image, and saves the user/image changes together through the shared scoped context. A concurrency stamp makes overlapping user changes detectable.

On database failure it deletes the newly uploaded file. On success it deletes the previous file. `DELETE /api/account/avatar` clears the user reference, removes metadata, commits, and then removes the old file. Account controller notifications and real-time updates are integrated with the team's account infrastructure.

## Limits and database changes

[ImageUploadOptions](../../backend/Core/Options/ImageUploadOptions.cs) is bound and validated in `Program.cs`. [appsettings.json](../../backend/API/appsettings.json) sets 5 MiB per image and 30 MiB per ordinary request. The same request-size setting is applied to Kestrel/form handling; Nginx's ordinary cap is 30 MiB.

The image/product/user EF configuration establishes storage-key uniqueness and the product/avatar relationships. `ProductImages` and `AddUserAvatar` migrations record schema changes. Their `.Designer.cs` companions and model snapshot are generated model metadata, rather than independently written business logic.

## Demonstration and checks

On a prepared test account: create a product with a valid image, confirm its URL, edit/reorder/remove images, reject an oversized or mismatched-format file, and reject another user's modification. Replace an avatar and remove it; verify metadata and file behavior after API container replacement.

These are proposed runtime acceptance checks. This documentation task inspected the code and existing guides; it did not execute those uploads or replace containers.

Read [product image guide](../product-image-uploads.md), [avatar guide](../avatar-image-uploads.md), [upload overview](../image-uploads.md), [upload testing](../image-upload-testing.md). Every related path is explained in the [Backend catalog](14-files-backend.md) and [Infrastructure catalog](13-files-infrastructure.md).
