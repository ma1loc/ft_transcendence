import { Service } from "@angular/core";
import { loadStripe } from "@stripe/stripe-js";
import { environment } from "../../../environments/environment";

@Service()
export class StripeService {
  stripe = loadStripe(environment.stripePublicKey);
}
