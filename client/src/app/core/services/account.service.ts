import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";

@Injectable({
  providedIn: "root",
})
export class AccountService {
  private BasedUrl = environment.ApiUrl;
  private http = inject(HttpClient);
  //   CurrentUser = signal<User | null>(null);

  login(body: any) {
    console.log("Login Request is send........");
    return this.http.post(this.BasedUrl + "login", body, {
      params: { useCookies: true },
    });
  }

  register(body: any) {
    return this.http.post(this.BasedUrl + "account/register", body);
  }

  onGoogleSignIn() {
    console.log("it's logged in with google successfully");
  }

  on42SignIn() {
    console.log("it's logged in with 42 successfully");
  }

  logout() {
    return this.http.post(this.BasedUrl + "account/logout", {});
  }

  getUserInfo() {}

  updateUserAddress() {}
}
