import { inject, Injectable, signal } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { User } from "../../shared/models/user";

@Injectable({
  providedIn: "root",
})
export class AccountService {
  private BasedUrl = environment.ApiUrl;
  private http = inject(HttpClient);
  currentUser = signal<User | null>(null);

  login(body: any) {
    return this.http.post(this.BasedUrl + "login", body, {
      params: { useCookies: true },
    });
  }

  register(body: any) {
    return this.http.post(this.BasedUrl + "account/register", body);
  }

  // TODO: Waiting for the back-end to implement google OAuth.
  onGoogleSignIn() {
    this.http
      .post(this.BasedUrl + "account/oauth2", {
        clientId: `${environment.googleClientId}`,
      })
      .subscribe({ next: () => {}, error: (err) => {} });
  }

  logout() {
    console.log("Logout button Clicked");
    this.currentUser.set(null);
    return this.http.post(this.BasedUrl + "account/logout", {});
  }

  // TODO:
  getUserInfo() {}

  // TODO:
  updateUserAddress() {}
}
