import { inject, Injectable } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { User } from "../../shared/models/user";
import { signal } from "@angular/core";

// TODO: NO Input Validation here:

@Injectable({
  providedIn: "root",
})
export class account {
  private BasedUrl = environment.ApiUrl;
  private http = inject(HttpClient);
  // CurrentUser: save user cridntionals after login
  CurrentUser = signal<User | null>(null);

  // TODO: Return type AND DTO

  login(body: any) {
    /*
		// >>> Used in the course
		var params = new HttpParams();
		params = params.append("useCookies", true);
		return this.http.post(this.BasedUrl + "login", body, { params });
	*/
    // >>> WHAT I HAVE DONE
    return this.http.post(this.BasedUrl + "login", body, {
      params: { useCookies: true },
    });
  }

  // done
  register(body: any) {
    return this.http.post(this.BasedUrl + "account/register", body);
  }

  logout() {
    return this.http.post(this.BasedUrl + "account/logout", {});
  }

  // TODO: using abservables. Bec: using GET method
  getUserInfo() {}

  // TODO: update user address
  updateUserAddress() {}
}
