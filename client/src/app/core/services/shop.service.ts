import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Pagination } from '../../shared/models/pagination';
import { CreateProductDto, Product, UpdateProductDto } from '../../shared/models/product';
import { environment } from '../../../environments/environment';	
import { Router } from "@angular/router";
import { ShopParams } from "../../shared/models/shop-params";
import { toQueryParams } from "../../shared/utils/shop-query-params";
import { map, Subscription, switchMap, of, Observable, Subject } from "rxjs";
import { shuffle } from "../../shared/utils/shuffle";
import { SKIP_ERROR_HANDLING } from "../interceptors/error-interceptor";
import { Seller } from "../../shared/models/seller";

// The API's max page size (MaxPageSize in ProductSpecParams.cs)
const HOME_PAGE_SIZE = 50;

// The products on one page of a seller's profile
export const SELLER_PAGE_SIZE = 12;

// getProductsByIds: a cart has 50 products at most, the API's max page size
const IDS_PAGE_SIZE = 50;

@Injectable({
	providedIn: 'root'
})
export class ShopService {
  private http: HttpClient = inject(HttpClient);
  private baseUrl: string = environment.ApiUrl;
  private router = inject(Router);
  // The import dialog sends the number of imported products; the seller page shows them
  productsImported = new Subject<number>();
  productList = signal<Product[]>([]);
  types = signal<string[]>([]);
  brands = signal<string[]>([]);
  productsCount = signal(0);

  // What the shop shows, read from the address by the shop page.
  // Change it only with changeParams()
  shopParams = signal(new ShopParams());
  homeProducts = signal<Product[]>([]);

  // true while a page of products loads
  loading = signal(false);
  
  // true when the last page of products did not load
  error = signal(false);
  private productsRequest?: Subscription;

  // The query params the API reads. Its pageIndex starts at 1
  private toHttpParams(shopParams: ShopParams) {
    let params = new HttpParams();

    if (shopParams.types.length) {
      params = params.append("types", shopParams.types.join(","));
    }

    if (shopParams.brands.length) {
      params = params.append("brands", shopParams.brands.join(","));
    }

    if (shopParams.sort) {
      params = params.append("sort", shopParams.sort);
    }

    if (shopParams.search) {
      params = params.append("search", shopParams.search);
    }

    params = params.append("pageSize", shopParams.pageSize);
    params = params.append("pageIndex", shopParams.pageIndex + 1);
    return params;
  }

  getProducts(shopParams: ShopParams) {
    const params = this.toHttpParams(shopParams);

    // A new request stops the one before, so an old answer can't arrive last
    this.productsRequest?.unsubscribe();
    this.loading.set(true);
    this.error.set(false);

    this.productsRequest = this.http
      .get<Pagination<Product>>(this.baseUrl + "products", { params })
      .subscribe({
        next: (response) => {
          // A page past the end (an old link, fewer products now): the last page.
          // replaceUrl: Back does not come back to the wrong page
          const lastPage = Math.max(0, Math.ceil(response.count / shopParams.pageSize) - 1);
          if (shopParams.pageIndex > lastPage) {
            // Only if the user is still on the shop: a late answer must not
            // pull them back from another page
            if (this.router.url.split("?")[0] === "/shop") {
              const queryParams = toQueryParams({ ...shopParams, pageIndex: lastPage });
              this.router.navigate(["/shop"], { queryParams, replaceUrl: true });
            }
            return;
          }

          this.productList.set(response.data);
          this.productsCount.set(response.count);
          this.loading.set(false);
        },
        // The page shows the error, not the console (the subject forbids console errors)
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }

  // The product as a multipart body, with the names of the API's DTO.
  // A list is the same name once per item
  private toFormData(product: CreateProductDto) {
    const formData = new FormData();
    formData.append("Name", product.name);
    formData.append("Description", product.description);
    formData.append("Price", String(product.price));
    formData.append("Type", product.type);
    formData.append("Brand", product.brand);
    formData.append("QuantityInStock", String(product.quantityInStock));
    for (const file of product.images) {
      formData.append("Images", file);
    }
    return formData;
  }

  // A new product for sale. The API answers with the product, its new id and its photos
  createProduct(product: CreateProductDto) {
    return this.http.post<Product>(this.baseUrl + "products", this.toFormData(product));
  }

  // Change a product. The new files go after the kept photos.
  // The API answers with the saved product, and 403 to a user who is not its owner
  updateProduct(id: number, product: UpdateProductDto) {
    const formData = this.toFormData(product);
    for (const imageId of product.removeImageIds) {
      formData.append("RemoveImageIds", String(imageId));
    }
    for (const imageId of product.imageOrder) {
      formData.append("ImageOrder", String(imageId));
    }
    return this.http.put<Product>(this.baseUrl + "products/" + id, formData);
  }

  // Delete a product. The API answers 204, and 403 to a user who is not its owner
  deleteProduct(id: number) {
    return this.http.delete(this.baseUrl + "products/" + id);
  }

  exportProducts(format: "csv" | "json") {
    return this.http.get(this.baseUrl + "products/export", {
      params: { format },
      observe: "events",
      reportProgress: true,
      responseType: "blob",
    });
  }

  // Adds the products of one ZIP file as new products. The import dialog shows its own errors
  importProducts(file: File) {
    const formData = new FormData();
    formData.append("File", file);
    return this.http.post<{ message: string; importedCount: number }>(
      this.baseUrl + "products/import",
      formData,
      { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) },
    );
  }

  // How many products these params find, without loading them: one page of
  // 1 product, and only the count is read
  countProducts(shopParams: ShopParams) {
    const params = this.toHttpParams({ ...shopParams, pageIndex: 0, pageSize: 1 });
    return this.http
      .get<Pagination<Product>>(this.baseUrl + "products", { params })
      .pipe(map((response) => response.count));
  }

  // The current params with some values changed. A new search, filter, sort or
  // page size starts again at page 1: pageIndex is 0 unless the change has one
  withChange(change: Partial<ShopParams>): ShopParams {
    return { ...this.shopParams(), pageIndex: 0, ...change };
  }

  // The one way to change the search, filters, sort or page. It writes the
  // address; the shop page reads it back and loads (Back and reload work too)
  changeParams(change: Partial<ShopParams>) {
    const queryParams = toQueryParams(this.withChange(change));
    this.router.navigate(["/shop"], { queryParams });
  }
  
  getBrands() {
    this.http.get<string[]>(this.baseUrl + "products/brands").subscribe({
      next: response => this.brands.set(response),
      error: () => this.brands.set([]),
    })
  }

  getTypes() {
    this.http.get<string[]>(this.baseUrl + "products/types").subscribe({
      next: response => this.types.set(response),
      error: () => this.types.set([]),
    })
  }

  // One product. The API answers 404 when there is no product with this id.
  // The callers show their own errors
  getProduct(id: number) {
    return this.http.get<Product>(this.baseUrl + "products/" + id, {
      context: new HttpContext().set(SKIP_ERROR_HANDLING, true),
    });
  }

  // A seller's public page, also with 0 products. The API answers 404 when
  // the user does not exist. The seller page shows its own errors
  getSeller(id: string) {
    return this.http.get<Seller>(this.baseUrl + "sellers/" + id, {
      context: new HttpContext().set(SKIP_ERROR_HANDLING, true),
    });
  }

  // These products, in one request (50 ids at most). A product that is gone
  // is not in the answer. The caller shows its own errors
  getProductsByIds(ids: number[]): Observable<Product[]> {
    // No ids: no request. Without ids, the API answers with all the products
    if (ids.length === 0) {
      return of([]);
    }

    const params = new HttpParams()
      .set("ids", ids.join(","))
      .set("pageSize", IDS_PAGE_SIZE);
    return this.http
      .get<Pagination<Product>>(this.baseUrl + "products", {
        params,
        context: new HttpContext().set(SKIP_ERROR_HANDLING, true),
      })
      .pipe(map((response) => response.data));
  }

  // One page of a seller's products. pageIndex starts at 0, the API's at 1
  getSellerProducts(ownerId: string, pageIndex: number) {
    const params = {
      ownerId: ownerId,
      pageSize: SELLER_PAGE_SIZE,
      pageIndex: pageIndex + 1,
    };
    return this.http.get<Pagination<Product>>(this.baseUrl + "products", { params });
  }

  // One page of 50 products (the API's pageIndex starts at 1)
  private getHomePage(pageIndex: number) {
    const params = new HttpParams().set("pageSize", HOME_PAGE_SIZE).set("pageIndex", pageIndex);
    return this.http.get<Pagination<Product>>(this.baseUrl + "products", { params });
  }
  
  getRandomProducts() {
    this.getHomePage(1)
      .pipe(
        switchMap((first) => {
          // Only full pages: the last page can have 3 products, not enough for 11
          const fullPages = Math.max(1, Math.floor(first.count / HOME_PAGE_SIZE));
          const page = Math.floor(Math.random() * fullPages) + 1;
          // Page 1 is already here: no second request
          return page === 1 ? of(first) : this.getHomePage(page);
        }),
      )
      .subscribe({
        next: (response) => this.homeProducts.set(shuffle(response.data)),
        error: () => this.homeProducts.set([]),
      });
  }
}
