// The search, filters, sort and page of the shop. Plain values: the service
// keeps one ShopParams in a signal and replaces it on every change
export class ShopParams {
  brands: string[] = [];
  types: string[] = [];
  sort = "name";
  pageIndex = 0;
  pageSize = 12;
  search = "";
}

// 12, 24 and 48 fill the rows of 2, 3 and 4 columns
export const PAGE_SIZES = [12, 24, 48];

// The orders the API knows (ProductSpecification.cs)
export const SORTS = ["name", "priceAsc", "priceDesc"];
