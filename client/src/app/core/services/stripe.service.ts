import { HttpClient } from "@angular/common/http";
import { inject, Service } from "@angular/core";
import { loadStripe } from "@stripe/stripe-js";
import { firstValueFrom } from "rxjs";
import { environment } from "../../../environments/environment";

@Service()
export class StripeService {
  private readonly http = inject(HttpClient);

  readonly stripe = firstValueFrom(
    this.http.get<{ publishableKey: string | null }>(environment.ApiUrl + "payments/config"),
  )
    .then(({ publishableKey }) => publishableKey ? loadStripe(publishableKey) : null)
    .catch(() => null);
}
