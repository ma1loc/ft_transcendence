import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { Header } from "./layout/header/header";
import { Footer } from "./layout/footer/footer";
import { Toast } from "./shared/components/toast/toast";
import { ToastService } from "./core/services/toast.service";
import { languageService } from "./core/services/language.service";
import { DialogHost } from "./shared/components/dialog-host/dialog-host";

@Component({
  imports: [
    RouterOutlet,
    Header,
    Footer,
    Toast,
    DialogHost,
  ],
  selector: "app-root",
  styleUrl: "./app.css",
  templateUrl: "./app.html",
})
export class App {
  toastService = inject(ToastService);
  languageService = inject(languageService);
}
