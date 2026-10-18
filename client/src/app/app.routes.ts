import { Routes } from "@angular/router";
import { ShopComponent } from "./features/shop/shop.component";
import { LoginComponent } from "./features/account/login/login.component";
import { RegisterComponent } from "./features/account/register/register.component";

export const routes: Routes = [
  { path: "shop", component: ShopComponent },
  { path: "account/login", component: LoginComponent },
  { path: "account/register", component: RegisterComponent },
  //   { path: "contact", component: RegisterComponent },
];
