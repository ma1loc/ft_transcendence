import { Routes } from "@angular/router";
import { Shop } from "./features/shop/shop";
import { LoginComponent } from "./features/account/login/login";
import { RegisterComponent } from "./features/account/register/register";
import { Privacy } from "./features/legal/privacy/privacy";
import { Terms } from "./features/legal/terms/terms";

export const routes: Routes = [
  { path: "shop", component: Shop },
  { path: "account/login", component: LoginComponent },
  { path: "account/register", component: RegisterComponent },
  { path: "privacy-policy", component: Privacy },
  { path: "terms-of-service", component: Terms },
];
