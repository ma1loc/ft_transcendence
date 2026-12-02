import { Component, effect, inject, signal } from "@angular/core";
import { StatusChip } from "../../../shared/components/status-chip/status-chip";
import { RouterLink } from "@angular/router";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { Separator } from "../../../shared/directives/separator";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { SaleService } from "../../../core/services/sale.service";
import { SellerSalePage, SellerSaleSummary } from "../../../shared/models/order";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { Paginator } from "../../../shared/components/paginator/paginator";
import { EmptyState } from "../../../shared/components/empty-state/empty-state";

type toShip = "Processing" | "Shipped" | "Delivered" | "Cancelled" | "all";

@Component({
  imports: [RouterLink,
    StatusChip,
    CurrencyPipe,
    DatePipe,
    Separator,
    TranslocoPipe,
    Paginator,
    EmptyState
  ],
  selector: "app-sales",
  styleUrls: ["../style.css", "./sales.css"],
  templateUrl: "./sales.html",
})
export class Sales {
  saleServ = inject(SaleService);
  toastServ = inject(ToastService);
  translocoServ = inject(TranslocoService);

  selectedFilter = signal<toShip>("Processing");
  summary = signal<SellerSaleSummary | null>(null);
  page = signal<number>(0);
  pageSize = signal<number>(10);
  salesPage = signal<SellerSalePage | null>(null);

  constructor() {
    effect(() => {
      this.saleServ.getSales(this.selectedFilter(), this.page() + 1, this.pageSize()).subscribe(
        {
          next: (res) => {
            this.salesPage.set(res);
          },
          error: () => {
            this.toastServ.exposeToastEvent(
              this.translocoServ.translate("sales.loadFailed"),
              toastTypes.Error
            )
          }
        }
      );
    })
    this.saleServ.getSalesSummary().subscribe({
      next: (res) => {
        this.summary.set(res);
      },
      error: () => {
        this.toastServ.exposeToastEvent(
          this.translocoServ.translate("sales.summaryFailed"),
          toastTypes.Error
        )
      }
    })
  }
}
