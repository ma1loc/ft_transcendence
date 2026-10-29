import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { Toast } from './shared/components/toast/toast';
import { ToastService } from './core/services/toast.service';
import { BidiModule } from '@angular/cdk/bidi';
import { languageService } from './core/services/language.service';
// RM-ME
import { ConfirmationDialog } from './shared/components/confirmation-dialog/confirmation-dialog';

@Component({
  imports: [RouterOutlet, Header, Footer, Toast, BidiModule, ConfirmationDialog],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  toastService = inject(ToastService);
  languageService = inject(languageService);
}
