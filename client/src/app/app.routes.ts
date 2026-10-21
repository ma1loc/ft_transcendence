import { Routes } from "@angular/router";
import { Shop } from "./features/shop/shop";
import { LoginComponent } from "./features/account/login/login.component";
import { RegisterComponent } from "./features/account/register/register.component";

export const routes: Routes = [
  { path: "shop", component: Shop },
  { path: "account/login", component: LoginComponent },
  { path: "account/register", component: RegisterComponent },
];
