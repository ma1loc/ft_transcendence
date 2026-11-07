import { inject, Injectable, signal } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { User } from "../../shared/models/user";
import { tap } from "rxjs";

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
      .get<User>(this.BasedUrl + "account/user-info")
      .pipe(tap((answer) => this.currentUser.set(answer)));
  }

  // ---------------------------------------------------

  // TODO: (skipped for now) Waiting for the back-end to implement google OAuth.
  onGoogleSignIn() {
    this.http
      .post(this.BasedUrl + "account/oauth2", {
        clientId: `${environment.googleClientId}`,
      })
      .subscribe({ next: () => {}, error: (err) => {} });
  }

  // TODO: Save cookie
  // ---------------------------------------------------

  // TODO: getAuthStatus

  // TODO: on C (skipped for now)
  updateUserAddress() {}
}
