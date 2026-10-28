# OpenAPI and Swagger UI team guide

This guide explains how API documentation works in SouqCraft, how to open it,
and how to use it when developing or testing the backend and frontend.
All shell commands below run from the repository root.

## Quick start

1. Run `make env` to create a local `.env` if one does not already exist.
2. Check that your local `.env` contains `API_ENVIRONMENT=Development`.
3. Run `make up` to build and start the stack.
4. Open [Swagger UI](https://localhost:8443/swagger).
5. Open [OpenAPI JSON](https://localhost:8443/openapi/v1.json) to see the raw
   API description.

These URLs use the template HTTPS port, `8443`. If your `.env` has a different
`HTTPS_PORT`, use that port. The browser may ask you to accept the project's
self-signed local certificate.

The API needs SQL Server, Redis, and the migration job to be ready before it
starts. Check startup with:

```bash
docker compose ps -a
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/health
```

## What OpenAPI and Swagger UI do

| Component | Role in this project |
| --- | --- |
| OpenAPI | A standard format for describing HTTP endpoints, parameters, request bodies, response codes, and data models. |
| OpenAPI JSON | The generated document served at `/openapi/v1.json`. Tools can read this document. |
| Swagger UI | A browser page at `/swagger` that reads the document and displays interactive documentation. |
| Controllers and models | The source code ASP.NET Core uses to generate the document. |

Swagger UI helps us inspect an endpoint and send a request without first
writing an Angular screen. The JSON also provides a shared API description
that can be imported into compatible API clients or used by client generators.

### Separate requests for the UI, documentation, and API

**Swagger UI and the OpenAPI endpoint handle separate requests.** A request
does not pass through OpenAPI and then get forwarded to Swagger.

Your configuration creates two different things:

```text
app.UseSwaggerUI(...)  -> /swagger          -> interactive documentation page
app.MapOpenApi()       -> /openapi/v1.json  -> generated API description as JSON
```

When you open Swagger, the browser loads the UI page and its assets. The UI's
JavaScript then makes a separate request for `/openapi/v1.json` and uses the
returned JSON to display the available operations.

Clicking **Execute** sends another request to the selected business endpoint,
such as `/api/Products`. nginx forwards that request to the API controller.
The OpenAPI document describes the endpoint; it does not forward or execute
the business request.

```mermaid
sequenceDiagram
    participant Browser as Browser / Swagger UI
    participant Nginx as nginx
    participant API as ASP.NET Core API

    Browser->>Nginx: GET /swagger/index.html
    Nginx->>API: GET /swagger/index.html
    API-->>Nginx: Swagger UI HTML
    Nginx-->>Browser: Swagger UI HTML
    Note over Browser,API: UI assets load in additional requests

    Browser->>Nginx: GET /openapi/v1.json
    Nginx->>API: GET /openapi/v1.json
    API-->>Nginx: Generated OpenAPI JSON
    Nginx-->>Browser: OpenAPI JSON used to display operations

    Note over Browser: User clicks Execute for the product list
    Browser->>Nginx: GET /api/Products
    Nginx->>API: GET /api/Products
    API-->>Nginx: Product-list response from the controller
    Nginx-->>Browser: Product-list response
```

## Where is the JSON file?

**There is no generated `openapi.json`, `v1.json`, or YAML file stored in the
repository by the current setup.** `/openapi/v1.json` is an HTTP route. When
requested, ASP.NET Core generates and returns the document from the running
application's endpoint metadata.

The `.json` suffix identifies the response format; it does not identify a
physical file inside the source folders or container.

To inspect the API structure, open:

```text
https://localhost:8443/openapi/v1.json
```

Look for these fields:

| JSON field | What it describes |
| --- | --- |
| `openapi` | The OpenAPI specification version used by the document. |
| `info` | API information such as its title and version. |
| `paths` | Endpoint paths and their HTTP operations, parameters, request bodies, and responses. |
| `components.schemas` | Reusable data structures referenced by the endpoints. |

`/openapi` alone is not the document route. `docker-compose.yml` describes our
containers and networks; it is not the OpenAPI documentation.

### Save a copy in the repository

To create a physical file that you can open in your editor:

```bash
curl --fail --cacert secrets/certs/dev.crt \
  https://localhost:8443/openapi/v1.json \
  --output docs/openapi.json
```

This creates or replaces `docs/openapi.json`. It is a snapshot: download it
again after API changes. The running Swagger UI continues reading the HTTP
endpoint; it does not read this saved copy. Saving a copy is optional and is
not required for Swagger UI to work.

## How the current implementation works

The project targets .NET 10. The package versions are declared in
[`backend/API/API.csproj`](../../backend/API/API.csproj):

| Package | Version in the project | Purpose |
| --- | --- | --- |
| `Microsoft.AspNetCore.OpenApi` | `10.0.11` | Generates and serves the OpenAPI document. |
| `Swashbuckle.AspNetCore.SwaggerUI` | `10.3.1` | Provides the Swagger UI page and its assets. |

Both are already referenced. Team members pulling this setup do not need to
add them again; the Docker build restores the project dependencies.

### API configuration

[`Program.cs`](../../backend/API/Program.cs) registers document generation
before building the app:

```csharp
builder.Services.AddOpenApi();
```

After building the app, it maps the document endpoint and configures the UI:

```csharp
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    app.UseSwaggerUI(options =>
    {
        options.RoutePrefix = "swagger";
        options.SwaggerEndpoint("/openapi/v1.json", "SouqCraft API v1");
    });
}
```

`MapOpenApi()` exposes the default `v1` document. `SwaggerEndpoint` tells the
UI where to fetch it. This is the built-in ASP.NET Core generator combined
with the Swashbuckle UI package, as shown in
[Microsoft's integration guide](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/using-openapi-documents?view=aspnetcore-10.0).

### Environment and Docker

[`docker-compose.yml`](../../docker-compose.yml) maps the `.env` setting
`API_ENVIRONMENT` to the API container's `ASPNETCORE_ENVIRONMENT`.
The current `.env.example` uses `Development`.

The condition in `Program.cs` enables both documentation routes only in
Development. Use `API_ENVIRONMENT=Production` for a production deployment;
these routes will then be unavailable. Check your existing `.env` directly:
`make env` preserves it, so changing `.env.example` does not update an
existing local configuration.

The API listens internally on port `8080`. Compose does not publish that port
to the host. For the Docker setup, use the public nginx HTTPS URL rather than
`http://localhost:8080`.

### nginx routing

[`nginx/nginx.conf`](../../nginx/nginx.conf) has separate proxy blocks for the
documentation paths inside its HTTPS server:

```nginx
# Swagger UI page and its assets
location /swagger {
    proxy_pass http://api_backend;
    proxy_http_version 1.1;

    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto https;
}

# OpenAPI JSON document
location /openapi/ {
    proxy_pass http://api_backend;
    proxy_http_version 1.1;

    proxy_set_header Host $http_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_set_header X-Forwarded-Proto https;
}
```

Both paths go to the API container. `$http_host` preserves the public port in
the Host header. The existing `/api/` block forwards business requests, while
the `/` block serves Angular.

## Test endpoints with Swagger UI

1. Open `https://localhost:8443/swagger`.
2. Expand an operation under Products, such as `GET /api/Products`.
3. Click **Try it out**.
4. Enter parameters or a JSON request body.
5. Click **Execute**.
6. Inspect the request URL, generated curl command, response status, body,
   and headers.

**These are real requests against the running application.** POST, PUT, and
DELETE can change database data. Use local test records when exploring them.

The routes currently implemented in
[`ProductsController.cs`](../../backend/API/Controllers/ProductsController.cs)
are:

| Method | Route | Action |
| --- | --- | --- |
| GET | `/api/Products` | List, filter, sort, and paginate products. |
| GET | `/api/Products/{id}` | Read one product. |
| GET | `/api/Products/brands` | List available brands. |
| GET | `/api/Products/types` | List available types. |
| POST | `/api/Products` | Create a product. |
| PUT | `/api/Products/{id}` | Update a product; the body ID must match the route ID. |
| DELETE | `/api/Products/{id}` | Delete a product. |

### Example: list products

Enter `PageIndex = 1`, `PageSize = 10`, and `Sort = priceAsc`. This sends a
request equivalent to:

```bash
curl --fail --cacert secrets/certs/dev.crt \
  'https://localhost:8443/api/Products?pageIndex=1&pageSize=10&sort=priceAsc'
```

The backend's
[`ProductSpecParams`](../../backend/Core/Specifications/ProductSpecParams.cs)
and [`ProductSpecification`](../../backend/Core/Specifications/ProductSpecification.cs)
define the query behavior:

| Parameter | Behavior |
| --- | --- |
| `pageIndex` | Starts at 1; values below 1 become 1. |
| `pageSize` | Defaults to 6; values are clamped to the range 1–50. |
| `sort` | `priceAsc`, `priceDesc`, or alphabetical ordering for other/omitted values. |
| `brands` | Brand names, supplied as repeated query values or comma-separated names. |
| `types` | Type names, supplied as repeated query values or comma-separated names. |
| `search` | Searches product names; input is trimmed and normalized to lowercase. |

The response contains `pageIndex`, `pageSize`, `count`, and `data`.
The backend uses page 1 for the first page; the Angular paginator uses index 0
and the shop service adds 1 before sending the request.

### Example: create a product

Select `POST /api/Products`, click **Try it out**, and use a body such as:

```json
{
  "name": "Handmade mug",
  "price": 120,
  "description": "A handmade ceramic mug",
  "pictureUrl": "/images/mug.jpg",
  "type": "Ceramics",
  "brand": "SouqCraft",
  "quantityInStock": 10
}
```

A successful creation returns `201 Created`, the created product, and a
`Location` header. Save the returned ID to test reading, updating, or deleting
that test record. A successful update or deletion returns `204 No Content`.

The current POST action accepts `Product` directly. A
[`CreateProductDto`](../../backend/API/DTOs/CreateProductDto.cs) exists, but the
action does not currently use it. Its validation attributes will describe and
validate the request only when the action accepts that DTO and maps it to the
entity. Do not assume those DTO constraints apply to the current action.

### Rate limiting during testing

Swagger requests to `/api/` pass through both nginx and the backend's rate
limiting. A rejected request can return `429 Too Many Requests`. The backend
limiter includes a `Retry-After` header when available; nginx rejections may
have a different body and no such header. See
[`RATE_LIMITING.md`](RATE_LIMITING.md) for the implementation and testing guide.

## Maintain documentation when adding endpoints

Backend developers define the routes, parameter types, request models, and
response models in C#. Rebuild and restart the API, then reload Swagger to
inspect the updated document. With Docker, `make up` builds the updated code;
restarting an old container alone does not rebuild the image.

ASP.NET Core can infer some information from method signatures and attributes.
Add explicit metadata when the inferred documentation needs more detail.
For example, the following is a suggested documentation improvement to the
existing single-product action:

```csharp
[HttpGet("{id:int}")]
[EndpointSummary("Get a product by ID")]
[ProducesResponseType(typeof(Product), StatusCodes.Status200OK)]
[ProducesResponseType(StatusCodes.Status404NotFound)]
public async Task<ActionResult<Product>> GetProduct(int id)
{
    var product = await repo.GetByIdAsync(id);

    if (product == null)
        return NotFound();

    return Ok(product);
}
```

The list action currently returns `Task<ActionResult>`, which does not identify
the paginated response model. To document its actual success shape, add:

```csharp
[ProducesResponseType(
    typeof(API.RequestHelpers.Pagination<Product>),
    StatusCodes.Status200OK)]
```

To document the backend's rate-limit error on an action, add:

```csharp
[ProducesResponseType(
    typeof(API.Errors.ApiErrorResponse),
    StatusCodes.Status429TooManyRequests)]
```

These are proposed metadata additions, not attributes already present on all
actions. Response annotations describe behavior; they do not make an action
return a status code or enforce that its response matches the annotation.
Keep them aligned with the controller and middleware behavior. See
[Microsoft's metadata guide](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/openapi/include-metadata?view=aspnetcore-10.0).

For everyday team work:

- Backend members update controller contracts and metadata with each endpoint
  change, then verify the generated document and actual responses.
- Frontend members inspect parameters, request bodies, and responses in
  Swagger before updating Angular services and models.
- DevOps members maintain the environment settings, nginx routes, and image
  builds that make the UI and JSON reachable.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| `/openapi` does not display JSON | Open the full document URL, `/openapi/v1.json`. |
| Swagger opens but reports “Failed to load API definition” | Open the JSON URL directly. Check `SwaggerEndpoint`, nginx's `/openapi/` route, and API logs. |
| The JSON URL displays Angular HTML | The request likely reached nginx's frontend fallback. Check the documentation proxy routes and rebuild the nginx image. |
| Documentation routes return 404 | Check that the running API environment is Development and that its image contains the documentation setup. |
| A code or nginx change is not visible | Run `make up` to rebuild and recreate the affected containers, then reload the browser. |
| Browser or curl reports a certificate error | Confirm the local certificate exists. Use `--cacert secrets/certs/dev.crt` with curl; the browser may require accepting the local certificate. |
| nginx returns 502 or the API is unavailable | Inspect service status and logs. SQL Server, Redis, migration, or API startup failures can prevent access. |
| A product request returns 429 | Allow the rate-limit window to reset; inspect `Retry-After` if present. |
| Swagger shows a generic response with no useful schema | Check the action's return type and add accurate response metadata. |

Useful diagnostics:

```bash
docker compose config --quiet
docker compose ps -a
docker compose logs --tail=100 api nginx ef-update
curl --fail --cacert secrets/certs/dev.crt https://localhost:8443/openapi/v1.json
```

To verify which JSON URL Swagger is actually requesting, open the browser's
developer tools, select **Network**, and reload Swagger. Inspect the request
for `v1.json` and its response status and body.
