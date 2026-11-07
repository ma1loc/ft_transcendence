// The search, filters, sort and page of the shop. Plain values: the service
// keeps one ShopParams in a signal and replaces it on every change
export class ShopParams {
  brands: string[] = [];
  types: string[] = [];
  sort = "name";
  pageIndex = 0;
  pageSize = 10;
  search = "";
}