# Testing product photo and avatar uploads

Run these steps in order from the repository root in one Bash session. They
create a dedicated account, a temporary product, and test uploads. Cleanup
removes that product and avatar; the registered account remains. These are
manual verification instructions with expected results, not newly recorded
test results. No Angular upload UI is required.

Read [the implementation and change overview](image-uploads.md) first if you
want to understand the code behind these requests. For browser-based testing,
use the Swagger checklists in the [product](product-image-uploads.md#15-manual-testing-in-swagger)
and [avatar](avatar-image-uploads.md#11-manual-testing-in-swagger) guides.

## 1. Start the stack and prepare local files

Requirements: the project's Docker/Make/OpenSSL setup, plus curl and jq.
Use two existing real PNG files, each non-empty and below 5 MiB.

```bash
make up
docker compose ps -a
docker compose logs --tail=40 ef-update api

UPLOAD_ORIGIN='https://localhost:8443'
UPLOAD_CA="$PWD/secrets/certs/dev.crt"
UPLOAD_FIRST='/absolute/path/to/first.png'
UPLOAD_SECOND='/absolute/path/to/second.png'
UPLOAD_TEST_DIR=$(mktemp -d /tmp/image-upload-check.XXXXXX)
UPLOAD_RUN=$(date +%s)-$$
UPLOAD_EMAIL="upload-check-${UPLOAD_RUN}@example.com"
UPLOAD_PASSWORD='LocalUploadCheck!42'

upload_api() {
  curl --silent --show-error --cacert "$UPLOAD_CA" \
    --cookie "$UPLOAD_TEST_DIR/cookies.txt" "$@"
}

upload_product_fields() {
  upload_api "$@" \
    -F 'Name=Upload check bowl' \
    -F 'Description=Temporary product for upload verification' \
    -F 'Price=25.00' \
    -F 'Type=Pottery' \
    -F 'Brand=UploadCheck' \
    -F 'QuantityInStock=10'
}

upload_api --fail-with-body "$UPLOAD_ORIGIN/health"
```

Replace both file paths before continuing. Adjust the origin to your configured
HTTPS port. The certificate path trusts the generated local certificate without
disabling TLS verification. If using another deployment, use its trusted CA.
The `ef-update` job must finish successfully and apply both `ProductImages` and
`AddUserAvatar` before testing. `make up` rebuilds the images and starts that job.
Swagger is available only when the API environment is Development; curl works
in either environment.

The helper prints HTTP bodies by default. Happy-path requests below stop curl
with an error on HTTP failures, save JSON for later checks, and print the status.
Run each block and inspect its result before continuing.

## 2. Register and authenticate a test account

```bash
jq -n --arg email "$UPLOAD_EMAIL" --arg password "$UPLOAD_PASSWORD" \
  '{firstName:"Upload",lastName:"Check",email:$email,password:$password}' \
  > "$UPLOAD_TEST_DIR/register.json"

upload_api --fail-with-body -X POST "$UPLOAD_ORIGIN/api/account/register" \
  -H 'Content-Type: application/json' \
  --data-binary "@$UPLOAD_TEST_DIR/register.json" -w '\nHTTP %{http_code}\n'

jq -n --arg email "$UPLOAD_EMAIL" --arg password "$UPLOAD_PASSWORD" \
  '{email:$email,password:$password}' > "$UPLOAD_TEST_DIR/login.json"

upload_api --fail-with-body -X POST "$UPLOAD_ORIGIN/api/login?useCookies=true" \
  --cookie-jar "$UPLOAD_TEST_DIR/cookies.txt" \
  -H 'Content-Type: application/json' \
  --data-binary "@$UPLOAD_TEST_DIR/login.json" -w '\nHTTP %{http_code}\n'

upload_api --fail-with-body "$UPLOAD_ORIGIN/api/account/user-info" \
  -o "$UPLOAD_TEST_DIR/user.json" -w 'HTTP %{http_code}\n'
jq -e '.avatar == null' "$UPLOAD_TEST_DIR/user.json"
```

Expect `200` for registration, login, and user info, and `true` from jq.
The cookie jar authenticates later requests. Do not use an existing personal
account: avatar replacement removes the account's previous uploaded avatar.

## 3. Create a product with two images and download one

```bash
upload_product_fields --fail-with-body "$UPLOAD_ORIGIN/api/products" \
  -F "Images=@${UPLOAD_FIRST};type=image/png" \
  -F "Images=@${UPLOAD_SECOND};type=image/png" \
  -o "$UPLOAD_TEST_DIR/product.json" -w 'HTTP %{http_code}\n'

jq -e '.images | length == 2' "$UPLOAD_TEST_DIR/product.json"
UPLOAD_PRODUCT_ID=$(jq -er '.id' "$UPLOAD_TEST_DIR/product.json")
UPLOAD_IMAGE_ONE=$(jq -er '.images[0].id' "$UPLOAD_TEST_DIR/product.json")
UPLOAD_IMAGE_TWO=$(jq -er '.images[1].id' "$UPLOAD_TEST_DIR/product.json")
UPLOAD_IMAGE_ONE_URL=$(jq -er '.images[0].url' "$UPLOAD_TEST_DIR/product.json")

upload_api --fail-with-body "$UPLOAD_ORIGIN/api/products/$UPLOAD_PRODUCT_ID" \
  -o "$UPLOAD_TEST_DIR/product-get.json" -w 'HTTP %{http_code}\n'
jq -e '.images | map(.sortOrder) == [0,1]' "$UPLOAD_TEST_DIR/product-get.json"

curl --silent --show-error --fail-with-body --cacert "$UPLOAD_CA" \
  "$UPLOAD_ORIGIN$UPLOAD_IMAGE_ONE_URL" \
  -o "$UPLOAD_TEST_DIR/product-download.png" -w 'HTTP %{http_code}\n'
cmp "$UPLOAD_FIRST" "$UPLOAD_TEST_DIR/product-download.png"
```

Expect `201` on creation, then `200` on both GET requests. jq must print `true`;
`cmp` must exit successfully with no output, proving the file bytes match.
The download deliberately sends no login cookie: image file reads are public.
Also GET `/api/products?search=Upload%20check%20bowl` and confirm the product
appears in the paginated `data` array with its image metadata.

## 4. Reorder, then replace a product image

```bash
upload_product_fields --fail-with-body -X PUT \
  "$UPLOAD_ORIGIN/api/products/$UPLOAD_PRODUCT_ID" \
  -F "ImageOrder=$UPLOAD_IMAGE_TWO" -F "ImageOrder=$UPLOAD_IMAGE_ONE" \
  -o "$UPLOAD_TEST_DIR/reordered.json" -w 'HTTP %{http_code}\n'
jq -e --argjson first "$UPLOAD_IMAGE_TWO" --argjson second "$UPLOAD_IMAGE_ONE" \
  '.images | map(.id) == [$first,$second]' "$UPLOAD_TEST_DIR/reordered.json"

upload_product_fields --fail-with-body -X PUT \
  "$UPLOAD_ORIGIN/api/products/$UPLOAD_PRODUCT_ID" \
  -F "RemoveImageIds=$UPLOAD_IMAGE_ONE" \
  -F "ImageOrder=$UPLOAD_IMAGE_TWO" \
  -F "Images=@${UPLOAD_FIRST};type=image/png" \
  -o "$UPLOAD_TEST_DIR/replaced.json" -w 'HTTP %{http_code}\n'
jq -e --argjson retained "$UPLOAD_IMAGE_TWO" --argjson removed "$UPLOAD_IMAGE_ONE" \
  '(.images | length == 2) and (.images[0].id == $retained) and
   (all(.images[]; .id != $removed)) and (.images | map(.sortOrder) == [0,1])' \
  "$UPLOAD_TEST_DIR/replaced.json"

upload_api "$UPLOAD_ORIGIN$UPLOAD_IMAGE_ONE_URL" \
  -o /dev/null -w 'HTTP %{http_code}\n'
```

Expect `200` on each PUT, both jq checks to print `true`, and `404` for the
removed file URL. GET the product again to confirm the persisted order and
replacement match the PUT response, including after the earlier cached read.
`ImageOrder` contains retained database image IDs only; newly uploaded files
are appended. The helper supplies the full product fields required for PUT.

## 5. Upload and replace the avatar

```bash
upload_api --fail-with-body -X PUT "$UPLOAD_ORIGIN/api/account/avatar" \
  -F "Image=@${UPLOAD_FIRST};type=image/png" \
  -o "$UPLOAD_TEST_DIR/avatar-first.json" -w 'HTTP %{http_code}\n'
UPLOAD_OLD_AVATAR_URL=$(jq -er '.url' "$UPLOAD_TEST_DIR/avatar-first.json")

upload_api --fail-with-body -X PUT "$UPLOAD_ORIGIN/api/account/avatar" \
  -F "Image=@${UPLOAD_SECOND};type=image/png" \
  -o "$UPLOAD_TEST_DIR/avatar-second.json" -w 'HTTP %{http_code}\n'
UPLOAD_AVATAR_ID=$(jq -er '.id' "$UPLOAD_TEST_DIR/avatar-second.json")
UPLOAD_AVATAR_URL=$(jq -er '.url' "$UPLOAD_TEST_DIR/avatar-second.json")

upload_api --fail-with-body "$UPLOAD_ORIGIN/api/account/user-info" \
  -o "$UPLOAD_TEST_DIR/user.json" -w 'HTTP %{http_code}\n'
jq -e --argjson id "$UPLOAD_AVATAR_ID" --arg url "$UPLOAD_AVATAR_URL" \
  '.avatar.id == $id and .avatar.url == $url and .avatar.productId == null' \
  "$UPLOAD_TEST_DIR/user.json"

upload_api --fail-with-body "$UPLOAD_ORIGIN$UPLOAD_AVATAR_URL" \
  -o "$UPLOAD_TEST_DIR/avatar-download.png" -w 'HTTP %{http_code}\n'
cmp "$UPLOAD_SECOND" "$UPLOAD_TEST_DIR/avatar-download.png"

upload_api "$UPLOAD_ORIGIN$UPLOAD_OLD_AVATAR_URL" \
  -o /dev/null -w 'HTTP %{http_code}\n'
```

Expect `200` for both uploads, user info, and the new file download; jq prints
`true` and `cmp` succeeds. The replacement must have a different image ID and
URL from the first upload. The old URL must return `404` after file cleanup.

## 6. Validate error handling before cleanup

The following invalid avatar replacement must leave the current avatar intact:

```bash
printf 'This is not an image.\n' > "$UPLOAD_TEST_DIR/not-image.txt"
upload_api -X PUT "$UPLOAD_ORIGIN/api/account/avatar" \
  -F "Image=@${UPLOAD_TEST_DIR}/not-image.txt;type=image/png" \
  -o "$UPLOAD_TEST_DIR/invalid.json" -w 'HTTP %{http_code}\n'
cat "$UPLOAD_TEST_DIR/invalid.json"

upload_api --fail-with-body "$UPLOAD_ORIGIN/api/account/user-info" \
  -o "$UPLOAD_TEST_DIR/user.json"
jq -e --argjson id "$UPLOAD_AVATAR_ID" '.avatar.id == $id' \
  "$UPLOAD_TEST_DIR/user.json"

curl --silent --show-error --cacert "$UPLOAD_CA" \
  -X PUT "$UPLOAD_ORIGIN/api/account/avatar" \
  -F "Image=@${UPLOAD_FIRST};type=image/png" \
  -o /dev/null -w 'HTTP %{http_code}\n'
```

Expect `400` for the invalid file, `true` for the unchanged avatar, and `401`
for the final request without authentication. `--fail-with-body` is omitted
where an HTTP error is the expected result.

Additional cases can be tested in Swagger or by adapting the earlier requests:

| Test | Expected result |
| --- | --- |
| Create a product with no `Images` or six files | `400` |
| Empty file, unsupported format, or valid PNG sent as `image/jpeg` | `400` |
| File larger than 5 MiB with total request below 30 MiB | `400` |
| Whole multipart body above the 30 MiB proxy cap | Typically `413`; body may come from nginx |
| Avatar PUT without required `Image` | `400` |
| Remove every product image without uploading a replacement | `400`; previous images remain |
| Remove an image ID from a different product | `400` |
| Incomplete or duplicated retained `ImageOrder` list | `400` |
| Product write or avatar DELETE without authentication | `401` |
| PUT/DELETE this product as a second registered account | `403` |
| Request a missing product ID | `404` |

For the ownership check, register a second account with a different email and
log in using a separate cookie jar. Repeat the full product PUT or DELETE with
that jar; do not overwrite the owner's jar. Avatar requests always address the
logged-in user, so changing a form user ID cannot select someone else's avatar.

To verify cleanup after a partially successful multi-file upload, create a
product with a valid PNG first and the text file second. Expect `400`, no new
product, and no new files left in `/app/uploads`. Compare directory listings
before and after with `docker compose exec api ls -1 /app/uploads` on an idle
local stack. Database failures and overlapping avatar writes require controlled
failure/concurrency testing; the simple HTTP checks above do not prove those paths.

## 7. Check persistence, then clean up test resources

Before deleting test data, recreate the API container:

```bash
docker compose up -d --force-recreate api
```

Wait for API health to recover. GET the test product, `user-info`, and the
current file URLs again. Expect the same metadata and bytes. This checks that
images survive replacing the container through the persistent upload volume.
Use normal Compose startup/recreation; removing volumes also removes file data.

Then remove only the resources created by this walkthrough:

```bash
upload_api --fail-with-body -X DELETE "$UPLOAD_ORIGIN/api/account/avatar" \
  -w 'HTTP %{http_code}\n'
upload_api --fail-with-body -X DELETE "$UPLOAD_ORIGIN/api/account/avatar" \
  -w 'HTTP %{http_code}\n'
upload_api --fail-with-body "$UPLOAD_ORIGIN/api/account/user-info" \
  -o "$UPLOAD_TEST_DIR/user.json"
jq -e '.avatar == null' "$UPLOAD_TEST_DIR/user.json"
upload_api "$UPLOAD_ORIGIN$UPLOAD_AVATAR_URL" \
  -o /dev/null -w 'HTTP %{http_code}\n'

upload_api --fail-with-body -X DELETE \
  "$UPLOAD_ORIGIN/api/products/$UPLOAD_PRODUCT_ID" -w 'HTTP %{http_code}\n'
upload_api "$UPLOAD_ORIGIN/api/products/$UPLOAD_PRODUCT_ID" \
  -o /dev/null -w 'HTTP %{http_code}\n'

while IFS= read -r upload_removed_url; do
  upload_api "$UPLOAD_ORIGIN$upload_removed_url" \
    -o /dev/null -w 'HTTP %{http_code}\n'
done < <(jq -r '.images[].url' "$UPLOAD_TEST_DIR/replaced.json")

upload_api --fail-with-body -X POST "$UPLOAD_ORIGIN/api/account/logout" \
  -w 'HTTP %{http_code}\n'
```

Expect `204` for both avatar DELETEs, product DELETE, and logout. User info
must show `avatar: null`. The deleted product and all deleted managed file
URLs must return `404`. curl makes fresh requests, avoiding browser image caches.
The temporary directory contains local request/response files and a cookie jar;
remove it when finished. The dedicated account remains registered.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `401` after login | Same origin, successful login, `useCookies=true`, and the saved cookie jar |
| `400` on every upload | Correct `Image`/`Images` field, real bytes, matching MIME type, and required product fields |
| `500` mentioning missing tables/columns | `docker compose logs ef-update`; apply pending migrations before API testing |
| `500` mentioning storage access | API upload-directory permissions and the mounted volume; inspect API logs |
| `413` | Total request body including multipart overhead; align nginx and backend limits |
| Image URL fails | Use the returned URL with the API origin, correct HTTPS port, and one slash before `api` |
| Profile button does nothing | Angular upload handlers are not implemented yet; test through curl or Swagger |
| Product photo missing in Angular | Frontend still expects `pictureUrl`; backend now returns `images[]` |

For failures, inspect `docker compose logs --tail=100 api nginx ef-update`.
