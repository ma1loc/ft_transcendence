import { inject, Injectable, signal } from "@angular/core";
import { environment } from "../../../environments/environment";

import { HttpClient, HttpContext } from "@angular/common/http";
import { Address, User } from "../../shared/models/user";

import { tap } from "rxjs";
import { SKIP_ERROR_HANDLING } from "../interceptors/error-interceptor";

@Injectable({
  providedIn: "root",
})
export class AccountService {
  private BasedUrl = environment.ApiUrl;
  private http = inject(HttpClient);
  currentUser = signal<User | null>(null);

  login(value: any) {
    return this.http.post(this.BasedUrl + "login", value, {
      params: { useCookies: true },
      context: new HttpContext().set(SKIP_ERROR_HANDLING, true),
    });
  }

  register(value: any) {
    return this.http.post(this.BasedUrl + "account/register", value);
  }

  logout() {
    return this.http.post(this.BasedUrl + "account/logout", {});
  }

  getUserInfo() {
    return this.http
      .get<User>(this.BasedUrl + "account/user-info", {
        context: new HttpContext().set(SKIP_ERROR_HANDLING, false),
      })
      .pipe(tap((answer) => this.currentUser.set(answer)));
  }

  onSubmitWithGoogle(returnUrl?: string) {
    if (returnUrl) sessionStorage.setItem("returnUrl", returnUrl);
    window.location.href = this.BasedUrl + "account/google/login";
  }

  // TODO: getAuthStatus

  updateUserAddress(newAddress: Address) {
    return this.http.post(this.BasedUrl + "account/address", newAddress, {
      context: new HttpContext().set(SKIP_ERROR_HANDLING, true),
    });
  }
}
