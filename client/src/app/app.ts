import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { BidiModule } from '@angular/cdk/bidi';
import { languageService } from './core/services/language.service';

@Component({
  imports: [RouterOutlet, Header, Footer, BidiModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  languageService = inject(languageService);
}
