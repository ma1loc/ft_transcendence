import { HttpClient } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { environment } from "../../../environments/environment";
import { FollowedShop } from "../../shared/models/followed-shop";
import { Follower } from "../../shared/models/follower";
import { Pagination } from "../../shared/models/pagination";

@Service()
export class FollowsService {
  private http = inject(HttpClient);
  private baseUrl = environment.ApiUrl;

  // Follow a seller's shop. The API answers 204, with no body
  follow(sellerId: string) {
    return this.http.post(this.baseUrl + "follows/" + sellerId, {});
  }

  // Stop following a seller's shop. The API answers 204
  unfollow(sellerId: string) {
    return this.http.delete(this.baseUrl + "follows/" + sellerId);
  }

  // The shops I follow, newest first. 50 = the most the API sends in one page
  getFollowedShops() {
    const params = { pageSize: 50 };
    return this.http.get<Pagination<FollowedShop>>(this.baseUrl + "follows", { params });
  }

  // The users who follow my shop, newest first. 50 at most, like above
  getFollowers() {
    const params = { pageSize: 50 };
    return this.http.get<Pagination<Follower>>(this.baseUrl + "follows/followers", { params });
  }
}
