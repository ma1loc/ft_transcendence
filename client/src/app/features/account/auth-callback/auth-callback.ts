import { Component, inject } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ToastService, toastTypes } from "../../../core/services/toast.service";
import { AccountService } from "../../../core/services/account.service";
import { TranslocoService } from "@jsverse/transloco";

@Component({
  imports: [],
  selector: "app-auth-callback",
  template: "",
})
export class AuthCallback {
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private toastServ = inject(ToastService);
  private accountServ = inject(AccountService);
  private translocoServ = inject(TranslocoService);

  constructor() {
    const query = this.activatedRoute.snapshot.queryParams;

    if (query["status"] === "success" && this.accountServ.currentUser()) {
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("auth.loginSuccess"),
        toastTypes.Success,
      );
      this.router.navigateByUrl("/shop", { replaceUrl: true });
    } else {
      this.toastServ.exposeToastEvent(
        this.translocoServ.translate("auth.googleFailed"),
        toastTypes.Error,
      );
      this.router.navigateByUrl("/account/login", { replaceUrl: true });
    }
  }
}
