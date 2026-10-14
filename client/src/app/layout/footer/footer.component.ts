import { Component, Input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';

@Component({
  imports: [TranslocoPipe, RouterLink],
  selector: 'app-footer',
  styleUrl: './footer.component.css',
  templateUrl: './footer.component.html',
})
export class FooterComponent {
	// TODO: choise the based color on => SOUQCRAFT, Explore, Home, Shop, Contact, Support, Contact, Account
}
