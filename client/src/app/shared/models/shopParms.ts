import { signal } from "@angular/core";

export class ShopParams {
    brands: string[] = [];
    types: string[] = [];
    sort = 'name';
    pageIndex = signal(0);
    pageSize = 10;
    search = signal('');
}