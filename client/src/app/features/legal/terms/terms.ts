import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [RouterLink, TranslocoPipe],
  selector: 'app-terms',
  styleUrl: './terms.css',
  templateUrl: './terms.html',
})
export class Terms {
}
