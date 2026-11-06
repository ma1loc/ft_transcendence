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

export const routes: Routes = [
  { path: "", component: Home },
  { path: "shop", component: Shop },
  { path: "account/login", component: LoginComponent },
  { path: "account/register", component: RegisterComponent },
  { path: "privacy-policy", component: Privacy },
  { path: "terms-of-service", component: Terms },

  {
    path: "account/settings",
    component: Settings,
    children: [
      { path: "", redirectTo: "profile", pathMatch: "full"},
      { path: "profile", component: Profile },
      { path: "preferences", component: Preferences },
      { path: "security", component: Security },
      { path: "api-keys", component: ApiKeys },
    ],
  },
];
