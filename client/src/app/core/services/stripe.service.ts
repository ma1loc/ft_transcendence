import { Service } from "@angular/core";
import { loadStripe } from "@stripe/stripe-js";
import { environment } from "../../../environments/environment";


/*
  loading stripe on s service injected right a way user open checkout
  making the stripe elements loaded faster.
  - stripePublicKey: define stripe account where the money go on charge
  - loadStripe return an object connected to stripePublicKey account
    stripe object returned and used to draws the card form elements.
    send card info to stripe and charges it.
*/
@Service()
export class StripeService {
  stripe = loadStripe(environment.stripePublicKey);
}
