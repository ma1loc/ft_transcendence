import { Routes } from "@angular/router";
import { Shop } from "./features/shop/shop";
import { LoginComponent } from "./features/account/login/login";
import { RegisterComponent } from "./features/account/register/register";
import { Privacy } from "./features/legal/privacy/privacy";
import { Terms } from "./features/legal/terms/terms";
import { Settings } from "./features/settings/settings";
import { Profile } from "./features/settings/profile/profile";

export const routes: Routes = [
  { path: "shop", component: Shop },
  { path: "account/login", component: LoginComponent },
  { path: "account/register", component: RegisterComponent },
  { path: "privacy-policy", component: Privacy },
  { path: "terms-of-service", component: Terms },

  // TODO: Settings content components
  {
    path: "account/settings",
    component: Settings,
    children: [
      { path: "profile", component: Profile }
    ],
  },
];
