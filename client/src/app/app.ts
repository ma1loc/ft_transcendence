import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
// > Import a header(navbar) components
import { HeaderComponent } from './layout/header/header.component';
import { ShopComponent } from './features/shop/shop.component';
import { MatSidenavContainer } from '@angular/material/sidenav';
import { FooterComponent } from './layout/footer/footer.component';

@Component({
  imports: [RouterOutlet, HeaderComponent, ShopComponent, MatSidenavContainer, FooterComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  // TODO: KNOW
  protected readonly title = signal('client');
}
