import { Routes } from "@angular/router";
import { Shop } from "./features/shop/shop";
import { LoginComponent } from "./features/account/login/login";
import { RegisterComponent } from "./features/account/register/register";
import { Privacy } from "./features/legal/privacy/privacy";
import { Terms } from "./features/legal/terms/terms";
import { Settings } from "./features/settings/settings";
import { Profile } from "./features/settings/profile/profile";
import { Preferences } from "./features/settings/preferences/preferences";
import { Security } from "./features/settings/security/security";
import { ApiKeys } from "./features/settings/api-keys/api-keys";
import { Home } from "./features/home/home";
import { guestGuard } from "./core/guards/guest-guard";
import { authGuard } from "./core/guards/auth-guard";
import { Checkout } from "./features/checkout/checkout";
import { AuthCallback } from "./features/account/auth-callback/auth-callback";

export const routes: Routes = [
  {
    path: "shop/:id",
    loadComponent: () =>
      import("./features/shop/product-details/product-details").then(
        (m) => m.ProductDetails,
      ),
      import("./features/shop/product-details/product-details").then(
        (m) => m.ProductDetails,
      ),
  },
  { path: "", component: Home },
  { path: "shop", component: Shop },
  {
    path: "account/login",
    component: LoginComponent,
    canActivate: [guestGuard],
  },
  {
    path: "account/register",
    component: RegisterComponent,
    canActivate: [guestGuard],
  },
  { path: "account/auth-callback", component: AuthCallback },
  { path: "privacy-policy", component: Privacy },
  { path: "terms-of-service", component: Terms },

  {
    path: "account/settings",
    component: Settings,
    canActivate: [authGuard],
    children: [
      { path: "", redirectTo: "profile", pathMatch: "full" },
      { path: "profile", component: Profile },
      { path: "preferences", component: Preferences },
      { path: "security", component: Security },
      { path: "api-keys", component: ApiKeys },
    ],
  },
  { path: "checkout", component: Checkout, canActivate: [authGuard] },
  { path: "**", component: Home }, // TODO: Wildcard route for a 404(Component that it's not yet exist)
];
