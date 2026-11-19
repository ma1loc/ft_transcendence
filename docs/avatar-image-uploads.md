# Avatar uploads: implementation and endpoint workflows

This guide explains the avatar implementation and how it reuses the existing
image service. For the shared file validation, physical storage, size settings,
and product integration, see [Product image uploads](product-image-uploads.md).

## 1. Responsibilities and existing project structure

```mermaid
flowchart TD
    Request[Authenticated multipart request] --> Controller[AccountController]
    Controller --> AvatarService[AvatarService in API/Services]
    AvatarService --> Identity[UserManager: load current user and avatar]
    AvatarService --> ImageService[Existing IImageService]
    ImageService --> Disk[Existing upload directory]
    ImageService --> Metadata[Unsaved Image metadata]
    Metadata --> AvatarService
    AvatarService --> Repository[Existing image repository]
    Repository --> SQL[Shared scoped StoreContext: user and image rows]
    AvatarService --> Controller
    Controller --> Response[Image metadata response]
```

The controller binds the HTTP request, obtains the authenticated user ID, maps
the file into `ImageUpload`, calls the avatar service, and returns an HTTP
response. All new avatar checks and persistence logic live in the service.
Existing account actions have not been refactored.

`AvatarService` manages the user's avatar relationship, replacement, ownership,
and cleanup. `ImageService` continues to manage only file validation, saving,
URLs, and physical deletion. It does not save image rows or authorize avatar
changes. The frontend, Docker configuration, and shared upload configuration
are unchanged by the avatar implementation.

## 2. Files added and changed

Paths are relative to the repository root.

| File | Change and purpose |
| --- | --- |
| [AvatarUploadDto.cs](../backend/API/DTOs/AvatarUploadDto.cs) | Added a required `IFormFile Image` for multipart input |
| [IAvatarService.cs](../backend/API/Services/IAvatarService.cs) | Added update and remove contracts accepting the authenticated user ID |
| [AvatarService.cs](../backend/API/Services/AvatarService.cs) | Added avatar rules, shared storage calls, database persistence, and cleanup |
| [AppUserConfiguration.cs](../backend/Infrastructure/Config/AppUserConfiguration.cs) | Added the nullable avatar foreign-key relationship |
| [AppUser.cs](../backend/Core/Entities/AppUser.cs) | Added `AvatarImageId` and the `Avatar` navigation |
| [AccountController.cs](../backend/API/Controllers/AccountController.cs) | Injected the avatar service, added PUT/DELETE actions, and included avatar metadata in `user-info` |
| [ClaimsPrincipalExtensions.cs](../backend/API/Extensions/ClaimsPrincipalExtensions.cs) | Included the avatar when loading the user with their address |
| [Program.cs](../backend/API/Program.cs) | Registered the scoped avatar service |
| [20261114223300_AddUserAvatar.cs](../backend/Infrastructure/Migrations/20261114223300_AddUserAvatar.cs) and matching `.Designer.cs` | Added the EF migration and generated metadata |
| [StoreContextModelSnapshot.cs](../backend/Infrastructure/Migrations/StoreContextModelSnapshot.cs) | Updated EF's current schema model |
| [product-image-uploads.md](product-image-uploads.md) and this guide | Documented the completed avatar integration |

No changes to `IImageService`, `ImageService`, the generic repository, or the
project layout were needed. No frontend changes or tests were added.

## 3. How the database relationship works

`AppUser` contains:

```csharp
public int? AvatarImageId { get; set; }
public Image? Avatar { get; set; }
```

`AvatarImageId` points to an `Images.Id`. A null value means the user has no
avatar. The navigation makes it possible to load the image metadata with the
user using `.Include(user => user.Avatar)`.

An avatar image uses the existing entity:

- `UploadedByUserId` is the authenticated user's ID.
- `ProductId` remains null because this is not a product image.
- `StorageKey` identifies the physical file internally.
- `Url` exposes the existing `/api/images/{generated-filename}` path.

The foreign key uses `DeleteBehavior.NoAction`. Deleting an image does not
automatically clear a user reference, and deleting a user does not cascade
through that avatar relationship. The avatar service explicitly clears or
replaces the reference and removes the old image record. Full account deletion
is outside these endpoints and would need to account for existing image links.

`StoreContext` already scans the Infrastructure configuration assembly, so it
discovers `AppUserConfiguration` without a new context registration.

## 4. How dependency injection works

The existing `Program.cs` image registration is reused. The only new service
registration is:

```csharp
builder.Services.AddScoped<IAvatarService, AvatarService>();
```

`AccountController` receives `IAvatarService`. The avatar implementation receives:

```csharp
public class AvatarService(
    UserManager<AppUser> userManager,
    IGenericRepository<Image> imageRepository,
    IImageService imageService) : IAvatarService
```

`UserManager` uses the existing Identity EF store. That store and the generic
image repository resolve the same scoped `StoreContext` during the request.
The avatar service loads a tracked user, changes the avatar navigation, and
saves through `imageRepository.SaveAllAsync()`.

That call saves all tracked changes in the shared context: the user reference,
the new image row, and any old image deletion. It does not save only the image
entity type. One EF save keeps those database changes transactional. The service
does not perform a separate `UserManager.UpdateAsync` save halfway through.

## 5. Endpoint contracts

| Method | Endpoint | Input | Success |
| --- | --- | --- | --- |
| PUT | `/api/account/avatar` | Authenticated multipart form containing one `Image` | `200 OK` with image metadata |
| DELETE | `/api/account/avatar` | Authentication; no body | `204 No Content` |
| GET | `/api/account/user-info` | Authentication | Existing user details plus `avatar`, or `avatar: null` |
| GET | `/api/images/{generated-filename}` | The URL returned for an image | Public image bytes if the file exists |

PUT creates an avatar when there is none and replaces it when one exists.
There is no separate avatar POST endpoint. The API does not accept a user ID
or an existing image ID in the upload form: the user comes from authentication
and each upload creates a new managed image.

## 6. PUT workflow: upload or replace an avatar

Set `BASE_URL` to the API origin and `TOKEN` to the current user's access token.
The origin below is an example; use your environment's origin and trusted TLS
configuration. `avatar.jpg` must be a local file.

```bash
BASE_URL='https://localhost:8443'

curl -i -X PUT "$BASE_URL/api/account/avatar" \
  -H "Authorization: Bearer $TOKEN" \
  -F 'Image=@avatar.jpg;type=image/jpeg'
```

Let curl set the multipart boundary through `-F`. The form field name is
`Image`, singular, rather than the product endpoint's `Images` field.

The request goes through these steps:

1. Authorization requires an authenticated user. Model binding creates
   `AvatarUploadDto` and validates that the file is supplied.
2. The controller creates `ImageUpload` from the filename, content type, length,
   and `OpenReadStream` function. It passes the authenticated user ID to the
   avatar service; it does not receive that ID from the form.
3. `AvatarService` requires a user ID and loads the tracked user and their
   current avatar. A missing/deleted authenticated user is rejected.
4. If an avatar already exists, the service checks its uploader matches the
   user and its `ProductId` is null. It refuses to modify another user's image
   or a product image through this relationship.
5. The service calls `imageService.SaveAsync(upload, user.Id, cancellationToken)`.
   The existing implementation validates the image and writes its bytes.
6. The returned metadata is added through the image repository, and assigned
   to `user.Avatar`. The previous image row is marked for deletion if present.
7. The user's `ConcurrencyStamp` is changed so overlapping tracked updates
   cannot silently overwrite an avatar based on a stale user record.
8. The shared context saves all database changes together. EF assigns the new
   image ID and updates `AvatarImageId`.
9. If that save throws or reports no saved changes, the new physical file is
   cleaned up and the request fails. The previous file has not been deleted.
10. After a successful save, the previous physical file is deleted, if any.
11. The controller returns `200 OK` with the new image metadata.

Illustrative response; values are examples rather than a recorded live response:

```json
{
  "id": 205,
  "originalName": "avatar.jpg",
  "url": "/api/images/3c40d5e6f7084192a3b4c5d6e7f8091a.jpg",
  "contentType": "image/jpeg",
  "size": 95000,
  "sortOrder": 0,
  "productId": null
}
```

The storage key and uploader ID are excluded from JSON by the existing image
entity attributes. Request the returned URL separately to retrieve its bytes.

## 7. GET workflow: read the current avatar

```bash
curl "$BASE_URL/api/account/user-info" \
  -H "Authorization: Bearer $TOKEN"
```

The existing user-loading extension now includes `Avatar` as well as `Address`.
The account response includes:

```json
{
  "id": "authenticated-user-id",
  "firstName": "Sara",
  "lastName": "Example",
  "email": "sara@example.com",
  "address": null,
  "avatar": {
    "id": 205,
    "originalName": "avatar.jpg",
    "url": "/api/images/3c40d5e6f7084192a3b4c5d6e7f8091a.jpg",
    "contentType": "image/jpeg",
    "size": 95000,
    "sortOrder": 0,
    "productId": null
  }
}
```

If the user has no avatar, `avatar` is null. To download the example file:

```bash
curl "$BASE_URL/api/images/3c40d5e6f7084192a3b4c5d6e7f8091a.jpg" \
  --output downloaded-avatar.jpg
```

The metadata endpoint is authenticated. The file URL uses the existing public
static file middleware; it does not check user ownership for reads. No new
`GET /api/account/avatar` action was needed.

## 8. DELETE workflow: remove the current avatar

```bash
curl -i -X DELETE "$BASE_URL/api/account/avatar" \
  -H "Authorization: Bearer $TOKEN"
```

1. The controller passes the authenticated user ID to `RemoveAsync`.
2. The service loads the user and avatar. If the avatar is already absent, it
   completes successfully, allowing repeated DELETE requests.
3. It verifies ownership and that the image is not associated with a product.
4. It clears `Avatar` and `AvatarImageId`, changes the concurrency stamp, and
   marks the image row for deletion.
5. It saves the user reference and image deletion together.
6. Only after that save succeeds does it delete the physical file.
7. The controller returns `204 No Content`. Later `user-info` returns
   `avatar: null`.

The order matters: deleting a file first could leave a user pointing at a
missing file if the database update then failed.

## 9. Shared limits, errors, and cleanup boundaries

Avatar uploads inherit the existing `ImageUpload` settings in `appsettings.json`:

- 5 MiB maximum per image with the current settings.
- 30 MiB request limit, with the existing multipart and nginx limits.
- JPEG, PNG, GIF, and WebP format/signature validation.
- The same generated filenames, upload directory, persistent Docker volume,
  and public image URL format as products.

There are no new request-size attributes or separate avatar storage settings.

| Situation | Behavior |
| --- | --- |
| Missing form file or invalid image | `400` from model/service validation |
| Unauthenticated or missing authenticated user | `401` |
| Existing avatar belongs to someone else or is a product image | `403` |
| No avatar on DELETE | `204`; no file/database write needed |
| Unexpected database/storage failure, including an unhandled EF concurrency conflict | Existing middleware returns `500` |
| Oversized whole request | Rejected by the server/proxy, typically `413` |

If a second request has already changed the tracked user's concurrency stamp,
EF rejects a conflicting save. A failed replacement attempts to remove its
new file and does not delete the previous file. The current middleware does
not map concurrency failures to a dedicated `409` response.

Filesystem deletion errors are logged by the existing image service and can
leave unused files after a successful database update. SQL and file storage
are separate resources; cleanup is not a distributed transaction. Unexpected
process termination can also interrupt cleanup.

## 10. Database migration

The `AddUserAvatar` migration adds the nullable `AvatarImageId` column to
`AspNetUsers`, an index, and its foreign key to `Images`. Existing users start
with no avatar. The migration requires the earlier `ProductImages` migration,
which introduced the shared image table.

From the repository root, with the existing database/design-time configuration
available, apply pending migrations using:

```bash
dotnet ef database update --project backend/Infrastructure --startup-project backend/API
```

The existing Compose `ef-update` service also applies pending migrations during
startup. Generating this migration and documenting the feature does not apply
it to a running database. Apply it before running the updated API.

## 11. Manual testing in Swagger

Use a dedicated account for these checks. The operations replace and remove
that account's avatar. For Swagger setup and cookie login, follow
[the product guide's authentication steps](product-image-uploads.md#step-1-prepare-swagger-and-authentication).
In particular, use `POST /api/login` with `useCookies=true`, then confirm
`GET /api/account/user-info` returns `200`.

### Step 1: upload the first avatar

1. Open `PUT /api/account/avatar` and click **Try it out**.
2. Select `multipart/form-data` if a content-type selector is shown.
3. Under `Image`, click **Choose File / Browse** and choose one real image.
   The field is singular `Image`, unlike the product upload's `Images` field.
4. Leave **Send empty value** unchecked if that option is shown.
5. Click **Execute**. Expect `200` with image metadata containing an `id` and `url`.
6. Record those values for the retrieval and replacement checks.

An illustrative response is:

```json
{
  "originalName": "avatar.png",
  "url": "/api/images/<generated-filename>.png",
  "contentType": "image/png",
  "size": 95000,
  "sortOrder": 0,
  "productId": null,
  "id": 205
}
```

The real generated filename and ID come from your response. Supported formats
are JPEG, PNG, GIF, and WebP, with the existing configured image-size limit.

PUT is used because `/api/account/avatar` represents the authenticated user's
single avatar. It sets the avatar when absent and replaces it when present;
there is no separate avatar POST operation to select in Swagger.

### Step 2: retrieve metadata and view the image

1. Execute `GET /api/account/user-info`.
2. Expect `200`, with `avatar.id` and `avatar.url` matching the upload response.
3. Open the returned URL using the same API origin as Swagger. For example:

   ```text
   https://localhost:8443/api/images/<generated-filename>.png
   ```

4. Expect the browser to display the uploaded image. You can also download it
   and compare it with the original file.

Use the returned filename, `https://` on the HTTPS port, and one slash before
`api`. The file URL is public; viewing it does not require the login cookie.
The `user-info` metadata endpoint does require authentication.

### Step 3: replace the avatar

1. Repeat `PUT /api/account/avatar`, selecting a different image.
2. Expect `200` with a different image ID and generated URL.
3. GET `user-info` and confirm it references the replacement.
4. Open the new URL and confirm it displays the new image.
5. Request the first image's old URL, bypassing the browser cache. Expect `404`
   after successful cleanup of the old managed file.

### Step 4: check an invalid upload preserves the avatar

1. Keep the replacement avatar's ID and URL.
2. Submit a plain-text file using the PUT endpoint's file selector. If the
   browser filters the selection, choose **All files** to select the text file.
3. Expect `400`, for example with the message
   `Only JPEG, PNG, GIF and WebP images are supported.`
4. GET `user-info` again. Confirm it still references the replacement avatar.
5. Confirm the replacement's image URL still returns the image.

Additional manual checks include a missing `Image` field and an image larger
than the configured per-image limit: expect `400` while the request stays
below the whole-request cap. A server/proxy request-size rejection is typically
`413`. Those additional cases are not part of the recorded live results below.

### Step 5: remove the avatar

1. Execute `DELETE /api/account/avatar`. It takes no request body.
2. Expect `204 No Content`.
3. Execute `GET /api/account/user-info`. Expect `200` with `avatar: null`.
4. Request the deleted avatar's URL with the browser cache bypassed. Expect `404`.
5. Repeat the DELETE. Expect `204` again because the avatar is already absent.

### Step 6: check unauthenticated access

1. Open Swagger in a private browser session without logging in, or log out
   through `POST /api/account/logout`.
2. Try uploading through `PUT /api/account/avatar` with a valid image.
3. Expect `401`. The upload must not create an avatar.

An already known image URL remains publicly readable until the file is deleted;
public image retrieval and authenticated avatar modification are separate paths.

## 12. Recorded live API checks

On 2026-11-15, the following checks passed against the running API at
`https://localhost:8443`, using a separate account and two valid PNG files.
These were HTTP requests to the same endpoints Swagger calls; the checks did
not automate the Swagger interface or add test code to the project.

| Check | Observed result |
| --- | --- |
| Register the dedicated account and log in using cookies | Both returned `200` |
| Read initial user info | `200`, `avatar: null` |
| Upload the first avatar with PUT | `200`, returned image ID and URL |
| Read user info after upload | `200`, matching avatar metadata |
| Download the first image | `200`, bytes matched the original exactly |
| Upload a replacement | `200`, different image ID and URL |
| Read user info after replacement | `200`, referenced the new image |
| Request the previous image URL | `404` |
| Download the replacement image | `200`, bytes matched the original exactly |
| Submit a plain-text file | `400`, existing avatar remained unchanged |
| Delete the avatar | `204` |
| Read user info after deletion | `200`, `avatar: null` |
| Request the deleted image URL | `404` |
| Repeat avatar deletion | `204` |
| Upload without authentication | `401` |
| Log out | `204` |

All 18 HTTP requests in that session returned the expected status. The
downloaded bytes and user-info references were also checked. Project file
hashes were unchanged before and after the session, and no test files were
added. The separate account remains registered; its avatar and uploaded files
were removed. This result records that session, not a guarantee about a later
deployment or every validation/concurrency scenario.
