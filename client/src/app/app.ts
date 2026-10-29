import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
// RM-ME
import { ConfirmationDialog } from './shared/components/confirmation-dialog/confirmation-dialog';
// RM-ME

@Component({
  // RM-ME: ConfirmationDialog
  imports: [RouterOutlet, Header, Footer, ConfirmationDialog],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
}
