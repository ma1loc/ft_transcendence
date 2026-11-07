import { Component, computed, input, output } from "@angular/core";
import { TranslocoPipe } from "@jsverse/transloco";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";

@Component({
  selector: "app-paginator",
  imports: [TranslocoPipe, Icon, IconButton],
  styleUrl: "./paginator.css",
  templateUrl: "./paginator.html",
  host: { "[hidden]": "pageCount() <= 1" },
})
export class Paginator {
  length = input.required<number>();
  pageIndex = input(0);
  pageSize = input(12);

  pageIndexChange = output<number>();

  pageCount = computed(() => Math.ceil(this.length() / this.pageSize()));

  // "13 – 24 of 128"
  rangeStart = computed(() => (this.length() === 0 ? 0 : this.pageIndex() * this.pageSize() + 1));
  rangeEnd = computed(() => Math.min((this.pageIndex() + 1) * this.pageSize(), this.length()));

  hasPrevious = computed(() => this.pageIndex() > 0);
  hasNext = computed(() => this.pageIndex() < this.pageCount() - 1);

  // The page numbers to draw, from 0. null = a gap ("…").
  // Always the first, the last, and the pages next to the current one.
  pages = computed(() => {
    const count = this.pageCount();
    const current = this.pageIndex();
    const shown = (page: number) =>
      page === 0 || page === count - 1 || Math.abs(page - current) <= 1;

    const pages: (number | null)[] = [];
    for (let page = 0; page < count; page++) {
      // A gap of one page shows the page: "1 2 3 4", not "1 … 3 4"
      if (shown(page) || (shown(page - 1) && shown(page + 1))) {
        pages.push(page);
      } else if (pages.at(-1) !== null) {
        pages.push(null);
      }
    }
    return pages;
  });

  goTo(pageIndex: number) {
    if (pageIndex !== this.pageIndex()) {
      this.pageIndexChange.emit(pageIndex);
    }
  }
}
