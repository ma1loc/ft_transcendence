import { ParamMap, Params } from "@angular/router";
import { PAGE_SIZES, ShopParams, SORTS } from "../../shared/models/shop-params";

// Higher pages count as this one. The API's numbers stay small, and
// getProducts() then goes to the real last page
const MAX_PAGE = 10000;
const MAX_SEARCH = 100;

// ShopParams -> the address:
// /shop?q=lamp&types=Lamps,Decor&brands=Nova&sort=priceAsc&page=2
// A default is left out (null), a list is one param joined with commas,
// and the page counts from 1
export function toQueryParams(params: ShopParams): Params {
  const defaults = new ShopParams();
  return {
    q: params.search || null,
    types: params.types.join(",") || null,
    brands: params.brands.join(",") || null,
    sort: params.sort !== defaults.sort ? params.sort : null,
    page: params.pageIndex > 0 ? params.pageIndex + 1 : null,
    size: params.pageSize !== defaults.pageSize ? params.pageSize : null,
  };
}

// The address -> ShopParams. A value the shop doesn't know (an old link,
// a typo) falls back to its default
export function fromQueryParams(query: ParamMap): ShopParams {
  const params = new ShopParams();
  params.search = query.get("q")?.trim().slice(0, MAX_SEARCH) ?? "";
  params.types = splitList(query.get("types"));
  params.brands = splitList(query.get("brands"));

  const sort = query.get("sort") ?? "";
  if (SORTS.includes(sort)) {
    params.sort = sort;
  }

  const size = Number(query.get("size"));
  if (PAGE_SIZES.includes(size)) {
    params.pageSize = size;
  }

  // page=2 is pageIndex 1. Not a whole number, or under 2: the first page
  const page = Number(query.get("page"));
  if (Number.isInteger(page) && page > 1) {
    params.pageIndex = Math.min(page, MAX_PAGE) - 1;
  }

  return params;
}

// "Nova,Atlas" -> ["Nova", "Atlas"]. Empty names are dropped
function splitList(value: string | null): string[] {
  return value ? value.split(",").map((name) => name.trim()).filter(Boolean) : [];
}
