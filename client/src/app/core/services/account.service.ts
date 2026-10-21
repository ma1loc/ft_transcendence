import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { User } from "../../shared/models/user";
import { signal } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class account {
  private BasedUrl = environment.ApiUrl;
  private http = inject(HttpClient);
  // TODO-CHECK: CurrentUser: save user conditionals after login
  CurrentUser = signal<User | null>(null);

  // ------------------------------------------------------------------------------
  // ---------------------------- Basic Login/Register ----------------------------
  // ------------------------------------------------------------------------------

  login(body: any) {
    /*
		// >>> Used in the course
		var params = new HttpParams();
		params = params.append("useCookies", true);
		return this.http.post(this.BasedUrl + "login", body, { params });
	*/

    console.log("Login Request is send........");
    return this.http.post(this.BasedUrl + "login", body, {
      params: { useCookies: true },
    });
  }

  register(body: any) {
    return this.http.post(this.BasedUrl + "account/register", body);
  }

  // ------------------------------------------------------------------------------
  // ------------------------------ Login With OAuth ------------------------------
  // ------------------------------------------------------------------------------

  onGoogleSignIn() {
    console.log("it's logged in with google successfully");
  }

  on42SignIn() {
    console.log("it's logged in with 42 successfully");
  }

  // ------------------------------------------------------------------------------

  logout() {
    return this.http.post(this.BasedUrl + "account/logout", {});
  }

  // TODO: using abservables. Bec: using GET method
  getUserInfo() {}

  // TODO: update user address
  updateUserAddress() {}
}
