import { inject, Injectable } from "@angular/core";
import { MatPaginatorIntl } from "@angular/material/paginator";
import { TranslocoService } from "@jsverse/transloco";

@Injectable()
export class PaginatorIntl extends MatPaginatorIntl {
  private transloco = inject(TranslocoService);

  constructor() {
    super();
    this.transloco.selectTranslateObject("paginator").subscribe((t) => {
      this.itemsPerPageLabel = t.itemsPerPage;
      this.firstPageLabel = t.firstPage;
      this.previousPageLabel = t.previousPage;
      this.nextPageLabel = t.nextPage;
      this.lastPageLabel = t.lastPage;
      this.changes.next();
    });
  }

  override getRangeLabel = (page: number, pageSize: number, length: number) => {
    const start = length === 0 ? 0 : page * pageSize + 1;
    const end = Math.min((page + 1) * pageSize, length);
    return this.transloco.translate("paginator.range", { start, end, length });
  };
}