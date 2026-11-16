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
    const knownErrors = [
      "google_failed",
      "account_role_failed",
      "sign_in_not_allowed",
      "google_email_not_verified",
      "account_exists",
      "account_creation_failed",
    ];

    if (query["status"] === "success") {
      if (this.accountServ.currentUser()) {
        this.onSuccess();
      } else {
        this.accountServ.getUserInfo().subscribe({
          next: () => this.onSuccess(),
          error: () => this.onFailure("auth.userLoadFailed"),
        });
      }
    } else {
      const error = query["error"];
      const key = knownErrors.includes(error)
        ? "auth.googleErrors." + error
        : "auth.googleFailed";
      this.onFailure(key);
    }
  }

  private onSuccess() {
    this.toastServ.exposeToastEvent(
      this.translocoServ.translate("auth.loginSuccess"),
      toastTypes.Success,
    );
    const saved = sessionStorage.getItem("returnUrl");
    sessionStorage.removeItem("returnUrl");
    const safe =
      saved && saved.startsWith("/") && !saved.startsWith("//")
        ? saved
        : "/shop";
    this.router.navigateByUrl(safe, { replaceUrl: true });
  }

  private onFailure(key: string) {
    this.toastServ.exposeToastEvent(
      this.translocoServ.translate(key),
      toastTypes.Error,
    );
    sessionStorage.removeItem("returnUrl");
    this.router.navigateByUrl("/account/login", { replaceUrl: true });
  }
}
