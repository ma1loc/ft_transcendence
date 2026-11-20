# Backend specifications and pagination: endpoint walkthrough

This guide explains the existing query system using the current product
endpoints. It describes repository code in this project, rather than proposing
new architecture. For file storage and product image CRUD, see
[Product image uploads](product-image-uploads.md).

## 1. What each part does

Imagine a client asks: "Give me page 2 of products whose names contain bowl,
from SouqCraft, with the cheapest first."

The backend separates that request into several responsibilities:

| Part | Question it answers |
| --- | --- |
| `ProductSpecParams` | What query options did the client request, after normalization? |
| `ProductSpecification` | Which products match, in what order, and which slice is needed? |
| `SpecificationEvaluator` | How should those rules be applied to an EF query? |
| `GenericRepository<Product>` | How is that query executed against the database? |
| `Pagination<Product>` | How should the page and its metadata be returned to the client? |
| `ProductService` | How do caching, query execution, image ordering, and response construction fit together? |
| Controller | How does the HTTP request reach the service and become an HTTP response? |

A specification is a C# object describing query rules. It is not a database
table, an HTTP response, or the result of executing a query. Constructing one
does not access SQL Server.

Pagination means returning only a portion of all matching rows. In this
project the specification defines that portion, while `Pagination<T>` packages
the resulting data and counts for the response.

## 2. Where the code lives

| File | Role |
| --- | --- |
| [ProductSpecParams.cs](../backend/Core/Specifications/ProductSpecParams.cs) | Query input and normalization |
| [ISpecification.cs](../backend/Core/Interfaces/ISpecification.cs) | Contracts describing criteria, ordering, paging, and projection |
| [BaseSpecification.cs](../backend/Core/Specifications/BaseSpecification.cs) | Shared storage and helper methods for query rules |
| [ProductSpecification.cs](../backend/Core/Specifications/ProductSpecification.cs) | Product name/brand/type filters, sorting, and paging |
| [BrandListSpecification.cs](../backend/Core/Specifications/BrandListSpecification.cs), [TypeListSpecification.cs](../backend/Core/Specifications/TypeListSpecification.cs) | Distinct string projections |
| [SpecificationEvaluator.cs](../backend/Infrastructure/Data/SpecificationEvaluator.cs) | Turn specification rules into LINQ query operations |
| [IGenericRepository.cs](../backend/Core/Interfaces/IGenericRepository.cs) | Persistence contract used by services |
| [GenericRepository.cs](../backend/Infrastructure/Data/GenericRepository.cs) | EF Core implementation of that contract |
| [Pagination.cs](../backend/API/RequestHelpers/Pagination.cs) | Page response container |
| [ProductService.cs](../backend/API/Services/ProductService.cs) | Coordinate cached and database-backed reads |
| [ProductsController.cs](../backend/API/Controllers/ProductsController.cs) | Bind query strings and return HTTP results |
| [ProductCacheExtention.cs](../backend/API/Extensions/ProductCacheExtention.cs) | Build product cache keys and increment their version |

These components stay in their existing API, Core, and Infrastructure projects.

## 3. Step 1: bind query parameters

Example endpoint:

```http
GET /api/products?pageIndex=2&pageSize=3&search=bowl&brands=SouqCraft&types=Pottery&sort=priceAsc
```

The controller accepts:

```csharp
[FromQuery] ProductSpecParams productParams
```

ASP.NET Core reads the query string and populates this object. Its setters
normalize supported values:

| Property | Default and behavior |
| --- | --- |
| `PageIndex` | Defaults to `1`; values below `1` become `1` |
| `PageSize` | Defaults to `6`; clamped to the range `1`–`50` |
| `Search` | Defaults to an empty string; trims input and converts it to lowercase |
| `Brands` | Defaults to an empty list; splits comma-separated entries and trims them |
| `Types` | Same splitting and trimming behavior as brands |
| `Sort` | Optional; interpreted by `ProductSpecification` |

Examples:

- `pageIndex=0&pageSize=200` becomes page index `1`, page size `50`.
- `search=%20BOWL%20` becomes `bowl`.
- `brands=SouqCraft,Atlas` becomes two brand values.
- Repeated fields such as `brands=SouqCraft&brands=Atlas` also bind to the list.

Clamping applies to successfully parsed integers. A value such as `pageSize=abc`
cannot bind to an integer and can produce an automatic `400` validation response.

Brand and type matching use database string comparison semantics. Their setters
do not convert values to lowercase or make case-sensitivity guarantees.

## 4. Step 2: the service checks the cache

The controller delegates:

```csharp
Ok(await productService.GetProductsAsync(productParams, cancellationToken));
```

`ProductService.GetProductsAsync` reads the current product cache version and
builds a key containing the serialized normalized parameters:

```text
products:images:v{version}:list:{serialized parameters}
```

Page index, page size, filters, and sorting are part of the key, so page 1 and
page 2 have different entries. A cached response returns immediately without
running the specification or repository queries. Entries expire after five
minutes. Redis connection failures handled by the cache service allow reads
to continue through the database path.

Successful product writes increment the version. Later requests use the new
version's keys; older entries remain until they expire. The cache does not
replace filtering or pagination: it reuses a previously produced page response.

## 5. Step 3: create a ProductSpecification

On a cache miss, the service creates:

```csharp
var specification = new ProductSpecification(parameters);
```

### Filtering rules

The specification's `Criteria` expression combines three groups with AND:

```text
(search is empty OR product name contains search)
AND (no selected brands OR product brand is one of the selected brands)
AND (no selected types OR product type is one of the selected types)
```

Two selected brands mean either brand is accepted within that group. A product
still has to satisfy the search and type groups too. Search checks `Name`, not
`Description`, and compares the lowercase name with normalized search text.

An empty brand/type list means no restriction from that filter. If there are
no search terms or filters, all products are eligible before paging.

### Ordering rules

| `Sort` value | Applied order |
| --- | --- |
| `priceAsc` | Price ascending |
| `priceDesc` | Price descending |
| Missing or any other value | Name ascending |

There is currently no secondary product ID ordering for equal prices or names,
so the relative order of ties is not guaranteed. Image ordering is separate:
the service orders images inside each returned product by `SortOrder`, then `Id`.

### Paging rules

The constructor calls:

```csharp
ApplyPaging(
    parameters.PageSize * (parameters.PageIndex - 1),
    parameters.PageSize);
```

For page `2` and page size `3`:

```text
Skip = 3 × (2 - 1) = 3
Take = 3
```

This means skip the first three matching products in the requested order and
return the next three. Page numbers are one-based, while `Skip` counts rows
starting from zero.

## 6. What BaseSpecification and expressions contribute

`BaseSpecification<T>` stores the rules provided by a concrete specification:

| Member | Purpose |
| --- | --- |
| `Criteria` | Boolean expression used by `Where` |
| `OrderBy` / `OrderByDescending` | Expression selecting the sort value |
| `IsDistinct` | Whether duplicate results should be removed |
| `Skip` / `Take` | How many results to skip and return |
| `IsPagingEnabled` | Whether the evaluator should apply paging |
| `ApplyCriteria(query)` | Apply only `Where`, used for the total count |

Methods such as `AddOrderBy` and `ApplyPaging` record these settings. They do
not execute the query.

The criteria type is `Expression<Func<T, bool>>`. It represents an expression
tree EF Core can inspect and translate into database operations. The repository
passes that expression to an EF-backed `IQueryable`; it does not load all
products first and then filter a C# list.

`BaseSpecification<T, TResult>` adds a `Select` expression for projecting an
entity into another result type, such as `Product` into `string`.

## 7. Step 4: evaluate and execute the page query

The service calls:

```csharp
var products = await repository.ListAsync(specification);
```

The repository starts with:

```csharp
context.Set<Product>().AsQueryable()
```

It passes that query and the specification to
`SpecificationEvaluator<Product>.GetQuery`. For the entity query overload,
the evaluator applies:

1. `Where`, when `Criteria` exists.
2. `OrderBy` or `OrderByDescending`, when configured.
3. `Distinct`, when configured.
4. `Skip` and `Take`, when paging is enabled.

These operations build the query. `GenericRepository.ListAsync` then calls
`ToListAsync`, which executes it and materializes the results.

For the example, the query is conceptually:

```csharp
context.Products
    .Where(product => product.Name.ToLower().Contains("bowl")
        && product.Brand == "SouqCraft"
        && product.Type == "Pottery")
    .OrderBy(product => product.Price)
    .Skip(3)
    .Take(3);
```

This is explanatory pseudocode, not an exact generated SQL statement. EF Core
translates the actual expression for SQL Server. Product configuration also
automatically includes related image metadata; it does not read physical files.

## 8. Step 5: count all matching products

The service separately calls:

```csharp
var count = await repository.CountAsync(specification);
```

The repository's implementation is:

```csharp
var query = context.Set<T>().AsQueryable();
query = spec.ApplyCriteria(query);
return await query.CountAsync();
```

`ApplyCriteria` applies the filters only. This count does not apply ordering,
`Skip`, or `Take`. It is the number of matching products across **all pages**.

For example, if eight products match and page size is three:

| Page | Skip | Returned products | Response `count` |
| --- | --- | --- | --- |
| 1 | 0 | First 3 | 8 |
| 2 | 3 | Next 3 | 8 |
| 3 | 6 | Last 2 | 8 |
| 4 | 9 | Empty array | 8 |

Counting the already-paged list would give at most three, preventing the client
from knowing whether more pages exist. This is why the service needs a page
query and a separate count query on a cache miss.

These are separate database operations, not a shared snapshot transaction. If
another request changes products between them, data and count may briefly
reflect different database moments.

## 9. Step 6: package and return Pagination<Product>

After ordering each product's images, the service creates:

```csharp
var result = new Pagination<Product>(
    parameters.PageIndex,
    parameters.PageSize,
    count,
    products);
```

`Pagination<T>` is a response container. It does not query, filter, count, sort,
or slice data by itself. Constructing it around an unpaged list would not make
that list paginated; `Skip` and `Take` must already have been applied upstream.

The service caches the response and the controller returns `200 OK`.
For eight matches and page 2 of size 3, the response shape is:

```json
{
  "pageIndex": 2,
  "pageSize": 3,
  "count": 8,
  "data": [
    { "id": 14, "name": "Bowl D", "price": 24, "images": [] },
    { "id": 22, "name": "Bowl E", "price": 27, "images": [] },
    { "id": 31, "name": "Bowl F", "price": 29, "images": [] }
  ]
}
```

This example abbreviates product objects and image lists to focus on pagination;
actual responses include all serializable product fields and image metadata.

The client can calculate:

```text
totalPages = ceiling(count / pageSize) = ceiling(8 / 3) = 3
hasNextPage = pageIndex × pageSize < count
            = 2 × 3 < 8
            = true
```

The current response does not include `totalPages` or `hasNextPage` properties;
these are derived values. If no products match, `count` is `0` and `data` is
empty. Asking for a page beyond the last page also returns an empty `data`
array with the real filtered total, rather than returning a missing-product error.

## 10. Complete endpoint workflow example

```mermaid
sequenceDiagram
    participant Client
    participant Controller as ProductsController
    participant Service as ProductService
    participant Cache as Product cache
    participant Repository as GenericRepository
    participant Evaluator as SpecificationEvaluator
    participant DB as SQL Server
    Client->>Controller: GET products with query parameters
    Note over Controller: Bind ProductSpecParams; normalize values
    Controller->>Service: GetProductsAsync(parameters)
    Service->>Cache: Read current version and cached page
    alt Page already cached
        Cache-->>Service: Pagination of products
    else Cache miss
        Note over Service: Construct ProductSpecification
        Service->>Repository: ListAsync(specification)
        Repository->>Evaluator: Compose filters, sorting, Skip and Take
        Evaluator-->>Repository: IQueryable
        Repository->>DB: Execute page query using ToListAsync
        DB-->>Repository: Products with image metadata
        Repository-->>Service: Page items
        Service->>Repository: CountAsync(specification)
        Repository->>DB: Count using criteria only
        DB-->>Service: Filtered total through repository
        Note over Service: Order images; construct Pagination
        Service->>Cache: Store page response for five minutes
    end
    Service-->>Controller: Pagination of products
    Controller-->>Client: 200 OK with pageIndex, pageSize, count, data
```

Try the request against your configured API origin:

```bash
BASE_URL='https://localhost:8443'

curl --get "$BASE_URL/api/products" \
  --data-urlencode 'pageIndex=2' \
  --data-urlencode 'pageSize=3' \
  --data-urlencode 'search=bowl' \
  --data-urlencode 'brands=SouqCraft' \
  --data-urlencode 'types=Pottery' \
  --data-urlencode 'sort=priceAsc'
```

The example values do not guarantee matches in your database. An empty page
can be a valid response, particularly with multiple filters or a later page.

## 11. Other endpoint workflows using specifications

### GET one product by ID

`GET /api/products/42` does not need pagination. On a cache miss, the service
uses an ID criterion:

```csharp
new BaseSpecification<Product>(product => product.Id == id)
```

The repository evaluates it and calls `FirstOrDefaultAsync`. The service throws
`NotFoundException` when no product matches; middleware maps that to `404`.
Otherwise the service orders images, caches the product, and returns it.

### GET brands and types

`GET /api/products/brands` uses `BrandListSpecification`, derived from
`BaseSpecification<Product, string>`:

```csharp
AddSelect(product => product.Brand);
ApplyDistinct();
```

The projection evaluator selects brand strings and then applies `Distinct`.
The repository returns a string list instead of full products. The types
endpoint works the same way with `product.Type`.

These specifications do not enable paging or configure ordering. The results
are distinct lists, but their order is not guaranteed by these specifications.
They do not return a `Pagination<T>` wrapper.

### API-key integration routes

`GET /api/integrations/products` uses the same service, parameters,
specifications, cache, and response shape as the public product list. Its
controller requires the API-key authentication scheme. Authentication differs;
the filtering and pagination pipeline is shared.

### Product writes

POST does not need a product listing specification: it creates a new entity.
PUT and DELETE use the ID-based lookup before checking ownership. Listing
filters and pagination are not part of the write operation. Image saving and
deletion remain the services' responsibilities, not the specification's job.

## 12. The existing base-controller pagination helper

[BaseApiController.cs](../backend/API/Controllers/BaseApiController.cs) retains
`CreatePagedResult<T>`, which lists items, counts matches, and wraps them in
`Pagination<T>`. It is an existing helper and has not been moved or removed.

The current product actions do **not** call that helper. They call
`ProductService`, which performs the read workflow and caching outside the
controller. The helper's existence does not mean the endpoint queries the
database twice through both paths.

## 13. Distinctions to remember when reading an endpoint

| If you see… | It means… |
| --- | --- |
| `new ProductSpecification(parameters)` | Query rules are being described, not executed yet |
| `SpecificationEvaluator.GetQuery(...)` | The LINQ query is being composed |
| `ToListAsync`, `FirstOrDefaultAsync`, or `CountAsync` on the EF query | A database operation is being executed |
| `repository.CountAsync(spec)` | Count the criteria matches, ignoring page boundaries |
| `new Pagination<T>(...)` | Package already-prepared data and metadata |
| A product cache hit | Reuse a previous response and skip database queries for this read |

Without the specification abstraction, the same filtering and ordering rules
would need to be written directly in each query path. Without database paging,
a listing could load every match before returning a small page. Without the
response wrapper's filtered count, the client could display the current items
but would not know the total number of matches from that response alone.
