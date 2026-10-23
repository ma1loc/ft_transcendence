import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  imports: [RouterLink, TranslocoPipe],
  selector: 'app-privacy',
  styleUrl: './privacy.css',
  templateUrl: './privacy.html',
})
export class Privacy {
}
