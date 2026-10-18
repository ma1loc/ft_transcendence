import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
// > Import a header(navbar) components
import { HeaderComponent } from "./layout/header/header.component";
// import { ShopComponent } from "./features/shop/shop.component";
import { FooterComponent } from "./layout/footer/footer.component";

@Component({
  //   imports: [RouterOutlet, HeaderComponent, ShopComponent, FooterComponent],
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  selector: "app-root",
  styleUrl: "./app.css",
  templateUrl: "./app.html",
})
export class App {}
