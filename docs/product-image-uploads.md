# Product image uploads: implementation and endpoint workflows

This guide describes the current backend code. It explains each part of the
upload implementation, why it exists, and what happens during each product
request. Example IDs and response values are illustrative, not results from a
running database.

For filtering, specifications, and pagination, read
[Backend specifications and pagination](backend-specifications-pagination.md).

## 1. Overall flow and responsibilities

```mermaid
flowchart TD
    Client[Client sends multipart form] --> Controller[ProductsController]
    Controller --> Mapping[ProductMappingExtensions]
    Mapping --> ProductService[ProductService]
    ProductService --> ImageService[ImageService]
    ImageService --> Disk[Upload directory: image bytes]
    ImageService --> Metadata[Image metadata returned to caller]
    Metadata --> ProductService
    ProductService --> Repository[Existing generic repositories]
    Repository --> SQL[SQL Server: products and image metadata]
    ProductService --> Cache[Product cache]
    ProductService --> Controller
    Controller --> Response[HTTP response containing product and images]
```

| Part | Responsibility | Why it exists |
| --- | --- | --- |
| Controller | Bind HTTP input, obtain the authenticated user ID, map input, call the service, return HTTP output | Keeps product rules and storage code outside controllers |
| Product service | Validate products, check ownership, coordinate files and database changes, order images, manage caching | Keeps the complete product operation in one place |
| Image service | Validate and save image bytes; delete managed files | Allows product and avatar features to share storage code |
| Repository | Query and save entities using the existing EF Core context | Reuses the project's persistence abstraction |
| Exception middleware | Convert service exceptions into HTTP errors | Avoids manual error checks in each product action |

The existing API, Core, and Infrastructure projects remain. Pagination and
product cache helpers remain in their original API folders. The generic
repository and base controller have not been rewritten for uploads.

## 2. Image bytes and image records are different

An upload creates two related things:

1. A physical file, such as `uploads/1a20b3c4d5e64f708192a3b4c5d6e7f8.jpg`.
2. An `Images` database row describing that file and linking it to its product.

The database does not contain the image bytes. The API returns a URL so the
client can request the bytes separately.

### Image entity

Source: [Image.cs](../backend/Core/Entities/Image.cs).

| Property | Meaning |
| --- | --- |
| `Id` | Database ID assigned when saving the image record |
| `OriginalName` | Sanitized original filename, useful for display or metadata |
| `Url` | Public URL used to retrieve the image |
| `ContentType` | Detected MIME type, such as `image/jpeg` |
| `Size` | Number of bytes stored |
| `SortOrder` | Position in the product image list; the first image has order `0` |
| `ProductId` | Product relationship; nullable so the entity is not restricted to products |
| `StorageKey` | Generated filename used internally to locate a managed file |
| `UploadedByUserId` | Authenticated uploader recorded internally |

`StorageKey` and `UploadedByUserId` have `[JsonIgnore]`: they remain in the
database but are not exposed in product JSON.

[Product.cs](../backend/Core/Entities/Product.cs) now has `List<Image> Images`
instead of `PictureUrl`. `Product.MaxImages` is currently `5`. The ordered list
is the source of truth; no computed product `pictureUrl` is returned.

## 3. From a multipart file to service input

### Step 1: bind the form

[CreateProductDto.cs](../backend/API/DTOs/CreateProductDto.cs) accepts ordinary
product fields plus `List<IFormFile> Images`. POST and PUT use `[FromForm]`
and consume `multipart/form-data`.

ASP.NET Core binds form fields and applies the DTO's validation attributes.
`[ApiController]` can return a validation response before the action runs.
The service also validates the product rules, including the final image count.

### Step 2: map HTTP objects into plain inputs

[ProductMappingExtensions.cs](../backend/API/Extensions/ProductMappingExtensions.cs)
creates a [ProductInput](../backend/Core/Models/ProductInput.cs). That input
contains the product fields, new uploads, IDs to remove, and optional ordering.

Each `IFormFile` becomes an [ImageUpload](../backend/Core/Models/ImageUpload.cs):

```csharp
public record ImageUpload(
    string OriginalName,
    string ContentType,
    long Length,
    Func<Stream> OpenReadStream);
```

`OpenReadStream` is a function the image service calls when it is ready to read
the bytes. Passing a function does not itself read the file. The image service
opens and disposes the stream during the request. This input keeps `IFormFile`
and other HTTP-specific types out of Core and the shared storage contract.

### Step 3: call the product service

The controller passes the mapped input and `userManager.GetUserId(User)` to
`IProductService`. The owner/uploader ID comes from authentication, not a form
field supplied by the client. The controller does not implement ownership,
file validation, image ordering, or database checks.

## 4. What ImageService does

Sources: [IImageService.cs](../backend/Core/Interfaces/IImageService.cs) and
[ImageService.cs](../backend/Infrastructure/Services/ImageService.cs).

`SaveAsync(upload, userId)` performs these steps:

1. Requires a non-empty uploader ID.
2. Rejects an empty file or a declared size above the configured image limit.
3. Removes directory components from the original name and checks its length.
4. Opens the upload stream and reads up to 12 header bytes.
5. Detects JPEG, PNG, GIF, or WebP from the header and checks the supplied MIME
   type against the detected type. The original extension does not determine
   the stored extension.
6. Generates a GUID filename with the detected format's extension.
7. Creates the destination file and copies the stream in chunks, checking the
   actual byte count against the limit and declared size.
8. Returns an `Image` with metadata, uploader ID, storage key, and relative URL.

The returned `Image` is **not yet saved in SQL Server**, so it does not yet have
its database-generated ID. `ProductService` attaches it to the product and saves
both together. Without this database step, a file would exist without a product
image record.

`DeleteAsync(image)` deletes the physical file when its storage key matches the
generated filename format. It does not delete the database row. Images imported
from old URLs have no storage key, so the service skips physical deletion for
those images.

The format check checks signatures and MIME types; it does not fully decode an
image. Filesystem deletion errors are logged and may leave unused files.

## 5. Endpoint contracts

| Method | Endpoint | Authentication | Successful result |
| --- | --- | --- | --- |
| POST | `/api/products` | Authenticated user | `201 Created`, product including images |
| GET | `/api/products` | Public | `200 OK`, paginated products including images |
| GET | `/api/products/{id}` | Public | `200 OK`, product including images |
| PUT | `/api/products/{id}` | Product owner | `200 OK`, updated product including images |
| DELETE | `/api/products/{id}` | Product owner | `204 No Content` |
| GET | `/api/images/{generated-filename}` | Public | Stored image bytes, if the file exists |

The product endpoints upload files directly. There is currently no standalone
`POST /api/images` endpoint and no standalone image deletion endpoint.

API-key integration reads under `/api/integrations/products` call the same
product service. They do not upload images.

## 6. POST workflow: create a product with two images

Set `BASE_URL` to your API origin and `TOKEN` to an access token for the current
user. The local origin below is an example; use the origin for your deployment.
Run the examples in a shell where those variables are set. Use trusted local
TLS certificates as required by your environment.

```bash
BASE_URL='https://localhost:8443'

curl -i "$BASE_URL/api/products" \
  -H "Authorization: Bearer $TOKEN" \
  -F 'Name=Handmade bowl' \
  -F 'Description=Glazed ceramic bowl' \
  -F 'Price=25.00' \
  -F 'Type=Pottery' \
  -F 'Brand=SouqCraft' \
  -F 'QuantityInStock=10' \
  -F 'Images=@front.jpg;type=image/jpeg' \
  -F 'Images=@side.png;type=image/png'
```

Repeat `Images` for each file. Let curl generate the multipart `Content-Type`
header and boundary through `-F`.

Server workflow:

1. Authentication and authorization establish the user for the POST request.
2. Form binding creates `CreateProductDto`; mapping creates `ProductInput`.
3. `ProductService.CreateAsync` checks the user ID, product fields, and the
   required final count of 1–5 images. It trims string product fields.
4. The service constructs a product whose `OwnerId` is the authenticated ID.
5. It calls `ImageService.SaveAsync` for each file and assigns orders `0`, `1`.
6. It attaches the returned metadata to `product.Images` and adds the product
   through `IGenericRepository<Product>`.
7. `SaveAllAsync` saves the product and image rows through EF Core. Database IDs
   and image `ProductId` values are assigned as part of persistence.
8. The product cache version is incremented so later reads use fresh keys.
9. The controller returns `201 Created` and a location for the product endpoint.

Illustrative response body:

```json
{
  "id": 42,
  "name": "Handmade bowl",
  "price": 25.00,
  "description": "Glazed ceramic bowl",
  "images": [
    {
      "id": 101,
      "originalName": "front.jpg",
      "url": "/api/images/1a20b3c4d5e64f708192a3b4c5d6e7f8.jpg",
      "contentType": "image/jpeg",
      "size": 120000,
      "sortOrder": 0,
      "productId": 42
    },
    {
      "id": 102,
      "originalName": "side.png",
      "url": "/api/images/2b30c4d5e6f7408192a3b4c5d6e7f809.png",
      "contentType": "image/png",
      "size": 180000,
      "sortOrder": 1,
      "productId": 42
    }
  ],
  "type": "Pottery",
  "brand": "SouqCraft",
  "quantityInStock": 10,
  "ownerId": "authenticated-user-id"
}
```

If a later upload or database save throws, the service attempts to delete files
already saved for this operation. File storage and SQL Server are separate
resources; this cleanup is not a transaction spanning both systems.

## 7. GET workflow: metadata first, image bytes second

```bash
curl "$BASE_URL/api/products/42"
```

1. The controller calls `ProductService.GetProductAsync`.
2. The service checks the product cache using the current cache version.
3. On a cache miss, it loads the product using the existing repository and an
   ID specification. EF's product configuration automatically includes images.
4. The service sorts images by `SortOrder`, then `Id`, and caches the product.
5. The controller returns JSON. A missing product produces `404`.

The GET does not read every image file or put its bytes in JSON. Request a
returned URL separately to download the image:

```bash
curl "$BASE_URL/api/images/1a20b3c4d5e64f708192a3b4c5d6e7f8.jpg" \
  --output downloaded-front.jpg
```

Static file middleware maps that URL to the upload directory. This file read
does not call `ProductService` or check ownership in the database. URLs are
relative to the backend origin. Legacy/seed image URLs may point elsewhere.

For a list request such as `/api/products?pageIndex=1&pageSize=6`, the same
ordered metadata appears inside each product in the paginated `data` array.

## 8. PUT workflow: remove one image and upload a replacement

[UpdateProductDto.cs](../backend/API/DTOs/UpdateProductDto.cs) adds these fields:

| Field | Meaning | If omitted |
| --- | --- | --- |
| `Images` | New image files to append | No new files are uploaded |
| `RemoveImageIds` | Existing image database IDs to remove | Existing images remain |
| `ImageOrder` | Every retained image ID, once each, in the desired order | Retained images keep their current order |

These IDs are `Images.Id` values, not product IDs or storage filenames. A PUT
requires all ordinary product fields; it is not a partial PATCH request.

Starting from the response above, remove image `101`, retain image `102`, and
append a new JPEG:

```bash
curl -i -X PUT "$BASE_URL/api/products/42" \
  -H "Authorization: Bearer $TOKEN" \
  -F 'Name=Handmade bowl' \
  -F 'Description=Glazed ceramic bowl with a new photo' \
  -F 'Price=27.00' \
  -F 'Type=Pottery' \
  -F 'Brand=SouqCraft' \
  -F 'QuantityInStock=10' \
  -F 'RemoveImageIds=101' \
  -F 'ImageOrder=102' \
  -F 'Images=@replacement.jpg;type=image/jpeg'
```

Server workflow:

1. Load the tracked product and images through the product repository.
2. Reject a missing product or a user who is not its owner.
3. Verify that every requested removal ID belongs to this product.
4. Calculate retained images and validate `retained + new uploads` is 1–5.
5. If `ImageOrder` is supplied, require every retained ID exactly once.
6. Upload new files before removing any existing physical files.
7. Update product fields, mark removed image rows for deletion using the image
   repository, and assign the combined list of retained and uploaded images.
8. Renumber orders from zero and save the tracked changes together. Both
   repositories share the request's scoped `StoreContext`.
9. After saving, delete removed physical files and invalidate product caches.
10. Return `200 OK` with the updated product and images.

The resulting order is image `102` at `0`, followed by the new image at `1`.
The new image receives a database ID when saved. To reorder two retained images
without uploading files, repeat fields such as `ImageOrder=102` and
`ImageOrder=101`, and send the full ordinary product details.

If uploading or saving throws, new files are cleaned up and the old physical
files are kept. Legacy products with no owner remain uneditable under the
existing ownership policy.

## 9. DELETE workflow

```bash
curl -i -X DELETE "$BASE_URL/api/products/42" \
  -H "Authorization: Bearer $TOKEN"
```

1. Require the authenticated user ID, load the product, and check ownership.
2. Keep the image metadata in memory for physical cleanup.
3. Remove the product through the repository and save.
4. The configured database cascade removes its image rows.
5. Call `ImageService.DeleteAsync` for each former image.
6. Invalidate product caches and return `204 No Content`.

Deleting SQL records alone cannot delete physical files. That is why the
service performs step 5 separately. Filesystem deletion failures are logged;
the product deletion can succeed while an unused file remains on disk.

## 10. Limits and storage configuration

Source: [appsettings.json](../backend/API/appsettings.json).

```json
{
  "ImageUpload": {
    "MaxImageSizeBytes": 5242880,
    "MaxRequestSizeBytes": 31457280
  }
}
```

| Setting or rule | Current value | Enforced by |
| --- | --- | --- |
| Maximum image size | 5 MiB = 5,242,880 bytes | `ImageService`, using `IOptions<ImageUploadOptions>` |
| Maximum whole request body | 30 MiB = 31,457,280 bytes | Kestrel configuration in `Program.cs` |
| Maximum multipart section body | Same request setting | `FormOptions.MultipartBodyLengthLimit` |
| Maximum product image count | 5 | `Product.MaxImages`, DTO attributes, and product service |
| Minimum final product image count | 1 | Product service |
| nginx whole request cap | `30m` | `nginx/nginx.conf` |

Request limits include form fields and multipart overhead. The multipart setting
is a section limit; the Kestrel setting caps the overall body. These configured
request limits are global, not attributes limited to the product actions.

[ImageUploadOptions.cs](../backend/Core/Options/ImageUploadOptions.cs) holds the
two byte limits. Startup validates a positive image limit and a request limit
at least as large as the image limit. Restart the API after changing values.
Environment overrides are `ImageUpload__MaxImageSizeBytes` and
`ImageUpload__MaxRequestSizeBytes`. If raising the request limit above nginx's
cap, change that proxy cap as well.

`ImageStorage:Path` selects the upload directory. Its default is `uploads`,
resolved relative to the API content root. Compose sets `ImageStorage__Path`
to `/app/uploads` and mounts the `image-uploads` named volume there. The
Dockerfile makes the directory writable by the application user. Back up this
volume along with SQL data: either one alone is insufficient for managed images.

## 11. Errors and cleanup boundaries

| Situation | Expected HTTP status | Handled by |
| --- | --- | --- |
| Invalid DTO, product rules, file size/type, or image IDs/order | `400` | API model validation or service validation and middleware |
| No authenticated user | `401` | Authentication/authorization or service exception mapping |
| Another user's product | `403` | Product service and exception middleware |
| Product does not exist | `404` | Product service and exception middleware |
| Whole request exceeds a server/proxy limit | Typically `413` | The server or proxy rejecting it |
| Unexpected storage/database failure | `500` | Exception middleware |

Error bodies can differ: automatic model validation, proxy rejection, and
service exceptions are different response paths. Service validation errors
use `ApiErrorResponse`, for example:

```json
{
  "statusCode": 400,
  "message": "A product must have between 1 and 5 images.",
  "details": null
}
```

Product caches expire after five minutes. Successful product writes increment
the cache version; new reads use keys with that version. The `products:images`
prefix separates current responses from cached JSON using the old product shape.

## 12. Database migration and existing photos

The `20261113175002_ProductImages` migration:

1. Creates the `Images` table, relationships, and indexes.
2. Copies non-empty old `Products.PictureUrl` values into image records.
3. Gives these imported references a null storage key, preserving external or
   seed URLs without treating them as files managed by the upload service.
4. Drops `Products.PictureUrl` after copying the URLs.

Its rollback recreates `PictureUrl` from the first ordered image per product
and drops `Images`. Seed products also use image collections now; seeding only
inserts them when the product table is empty.

With the existing database and design-time configuration available, the command
to apply migrations from the repository root is:

```bash
dotnet ef database update --project backend/Infrastructure --startup-project backend/API
```

The Compose `ef-update` service also applies migrations during startup. Creating
this guide does not run migrations or modify a running database.

## 13. Files involved and why they changed

All paths in this table are relative to the repository root.

| Files | Purpose |
| --- | --- |
| `backend/Core/Entities/Image.cs`, `Product.cs` | Add shared image metadata and replace the product's single photo with a list |
| `backend/Core/Interfaces/IImageService.cs` | Define the reusable file save/delete contract |
| `backend/Core/Models/ImageUpload.cs`, `ProductInput.cs` | Describe stream uploads and product service input without HTTP types |
| `backend/Core/Options/ImageUploadOptions.cs` | Bind configurable byte limits |
| `backend/Core/Exceptions/ForbiddenException.cs`, `NotFoundException.cs` | Express service failures without returning MVC results from services |
| `backend/Infrastructure/Services/ImageService.cs` | Implement validation, physical storage, URLs, and file deletion |
| `backend/API/Services/IProductService.cs`, `ProductService.cs` | Coordinate product CRUD through existing repositories and the image service |
| `backend/API/Controllers/ProductsController.cs` | Bind multipart requests and delegate product operations |
| `backend/API/Controllers/IntegrationProductsController.cs` | Reuse the same product read service for API-key clients |
| `backend/API/DTOs/CreateProductDto.cs`, `UpdateProductDto.cs` | Accept uploads, removal IDs, and ordering |
| `backend/API/Extensions/ProductMappingExtensions.cs` | Map HTTP-bound files and fields to service inputs |
| `backend/API/Extensions/ProductCacheExtention.cs` | Separate the new image-list cache payloads from old cached products |
| `backend/API/Middleware/ExceptionMiddleware.cs` | Translate service failures to HTTP status codes |
| `backend/API/Program.cs`, `appsettings.json` | Register services, read limits, and expose stored files |
| `backend/Infrastructure/Data/StoreContext.cs` | Expose the image table to EF Core |
| `backend/Infrastructure/Config/ImageConfiguration.cs`, `ProductConfiguration.cs` | Configure relationships, indexes, cascade deletion, and automatic image loading |
| `backend/Infrastructure/Migrations/20261113175002_ProductImages.cs`, matching `.Designer.cs`, `StoreContextModelSnapshot.cs` | Define the schema change and preserve old photo references |
| `backend/Infrastructure/Data/SeedData/products.json` | Use the new image collection shape for initial products |
| `backend/API/Controllers/CartController.cs` | Populate the cart's existing photo snapshot from the first product image |
| `backend/API/Dockerfile`, `docker-compose.yml` | Provide writable persistent file storage |
| `nginx/nginx.conf` | Allow the current 30 MiB request size through the proxy |
| `.gitignore` | Keep local uploaded files out of version control |
| `.dockerignore`, `backend/.dockerignore`, `backend/API/.dockerignore` | Keep uploaded runtime files out of Docker build contexts |
| `backend/API/API.csproj` | Exclude local uploads from published application content |
| `docs/product-image-uploads.md` | Document the implementation and endpoint workflows |

`Pagination.cs`, `BaseApiController.cs`, and the generic repository remain in
their existing locations and were not changed for this integration. No
frontend code or tests were added by the upload work.

## 14. Shared storage for avatars

Avatar uploads now reuse this same `IImageService`. The account controller
delegates to `AvatarService`, which maintains `AppUser.AvatarImageId` and saves
image metadata with the user reference. It exposes authenticated
`PUT /api/account/avatar` and `DELETE /api/account/avatar`; avatar metadata
is included in `GET /api/account/user-info`.

No separate storage system, Docker configuration, or upload limit was added.
Read [Avatar uploads and endpoint workflows](avatar-image-uploads.md) for the
implementation, changed files, request examples, and cleanup behavior.

## 15. Manual testing in Swagger

This section is a manual checklist. It does not add automated tests to the
project. Use a dedicated account and products you create for these checks.

### Step 1: prepare Swagger and authentication

1. Ensure the API and database are running and pending migrations are applied.
2. Open Swagger at your API origin, for example
   `https://localhost:8443/swagger`. Swagger is enabled in Development.
3. If necessary, use `POST /api/account/register` to create an account. Supply
   `firstName`, `lastName`, `email`, and a password meeting Identity's rules.
4. Open `POST /api/login`, click **Try it out**, and set `useCookies` to `true`.
   Send your email and password in the request body:

   ```json
   {
     "email": "your-account@example.com",
     "password": "your-password"
   }
   ```

5. Expect `200`. The browser stores the login cookie for subsequent requests
   to this API origin.
6. Execute `GET /api/account/user-info`. Expect `200` with your account details.

Logging into a frontend that stores a bearer token does not automatically add
that token to Swagger requests. The cookie login above establishes Swagger's
authentication without requiring a bearer **Authorize** button.

### Step 2: create a product and upload images

1. Expand `POST /api/products` and click **Try it out**.
2. Select `multipart/form-data` if a content-type selector is shown.
3. Enter valid product values:

   | Field | Example |
   | --- | --- |
   | `Name` | Upload check bowl |
   | `Description` | Product created for a manual upload check |
   | `Price` | 25 |
   | `Type` | Pottery |
   | `Brand` | SouqCraft |
   | `QuantityInStock` | 10 |

4. Under `Images`, use **Choose Files / Browse** to select one or two real
   JPEG, PNG, GIF, or WebP files. Use the file selector; the multipart request
   must contain file bytes. If shown, leave **Send empty value** unchecked.
5. Click **Execute**. Expect `201` with the product's `id` and `images` list.
6. Record the product ID and each image's `id` and `url`. Image IDs and the
   product ID identify different database records, even if values happen to match.

Swagger generates the multipart request body. You do not write JSON containing
the local file path. The current product rule requires 1–5 images, each no
larger than the configured 5 MiB limit.

### Step 3: read the product and display its image

1. Execute `GET /api/products/{id}` with the recorded product ID. Expect `200`.
2. Confirm `images` includes the returned metadata and ordered image IDs.
3. Copy an image's `url`, such as `/api/images/<generated-filename>.png`.
4. Append it to the same origin used by Swagger and open it in a browser tab:

   ```text
   https://localhost:8443/api/images/<generated-filename>.png
   ```

5. Expect the browser to display the image. The product GET returns metadata;
   the separate image URL returns the actual bytes.
6. Execute `GET /api/products` and confirm its paginated `data` products also
   contain image lists, adjusting the page or search to find your product.

Use the actual filename returned by your response. Use `https://` for this
HTTPS origin, retain the port, and use a single slash before `api`. Sending
`http://` to the HTTPS port can produce `400 Bad Request`; a URL with
`//api/images/` can fail routing. The product response's `Location` header
identifies the product resource; the image address is in `images[].url`.

### Step 4: add, remove, and reorder product images

1. Expand `PUT /api/products/{id}` and click **Try it out**.
2. Enter the product ID and all ordinary product fields again. PUT requires
   the complete product input.
3. To add an image, select a new file under `Images`. Omit removal and ordering
   fields unless needed. Expect `200` with existing images followed by the new one.
4. To remove an image, put its image ID in `RemoveImageIds`. Omit new files
   when no upload is needed. Keep at least one image overall.
5. To reorder images, put every retained image ID in `ImageOrder`, once each,
   in the desired order. Use Swagger's array item controls if shown. Do not
   include removed IDs or IDs for files that have not been saved yet.
6. After each update, GET the product again and inspect its list and `sortOrder`.
7. Open a removed managed image's old URL. Expect `404` after successful cleanup;
   bypass the browser cache if it still displays a previously loaded image.

If Swagger offers **Send empty value**, leave it unchecked for optional arrays
and file fields you intend to omit. An empty text value is not an image ID.
Imported/seed photo URLs are external references and are not deleted physically.

### Step 5: delete the product and check cleanup

1. Record the remaining managed image URLs.
2. Execute `DELETE /api/products/{id}` as the product owner. Expect `204`.
3. GET the same product ID. Expect `404`.
4. Request its former managed image URLs with the browser cache bypassed.
   Expect `404` after successful file deletion.

### Step 6: optional validation and authorization checks

| Check | Expected result |
| --- | --- |
| Create a product without images | `400` |
| Upload a plain-text file as an image | `400` |
| Upload an image larger than 5 MiB while the request remains below the whole-request cap | `400` |
| Exceed the whole-request/proxy cap | Usually `413` |
| Remove every image without uploading a replacement | `400`; existing images remain |
| Supply a removal ID from another product | `400` |
| Supply an incomplete or duplicated retained `ImageOrder` list | `400` |
| Create, update, or delete without authentication | `401` |
| Update or delete the product while logged in as another user | `403` |

Use another account or a private browser session for authorization checks.
These are expected outcomes to check manually; this checklist does not claim
that every product case has been executed. The recorded live avatar checks
are listed in the [avatar testing guide](avatar-image-uploads.md#12-recorded-live-api-checks).
