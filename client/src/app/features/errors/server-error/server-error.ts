import { Component, inject } from "@angular/core";
import { Router, RouterLink } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { ErrorPage } from "../../../shared/components/error-page/error-page";
import { Button } from "../../../shared/components/button/button";
import { Icon } from "../../../shared/components/icon/icon";
import { ApiError } from "../../../shared/models/api-error";

@Component({
  selector: "app-server-error",
  imports: [RouterLink, TranslocoPipe, ErrorPage, Button, Icon],
  templateUrl: "./server-error.html",
  styleUrl: "./server-error.css",
})
export class ServerError {
  private router = inject(Router);

  // The error interceptor sends the API's answer in the navigation state.
  // Opened from the address bar: no navigation state, no error
  error?: ApiError = this.router.currentNavigation()?.extras.state?.["error"];
}
