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
  readonly team = [
    { name: "Imane Joubair", github: "ImaneJb1", role: "a" },
    { name: "Mohamed Boussetta", github: "medob6", role: "b" },
    { name: "Alae Azzaoui", github: "AzzaouiAlae", role: "c" },
    { name: "Youness Anflous", github: "ma1loc", role: "d" },
    { name: "Ilyas", github: "meslakiam", role: "e" },
  ];
}
