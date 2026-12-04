import { Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoPipe } from "@jsverse/transloco";
import { Avatar } from "../../shared/components/avatar/avatar";
import { Button } from "../../shared/components/button/button";
import { Icon } from "../../shared/components/icon/icon";
import { Feature, features, team } from "./about-data";

@Component({
  selector: "app-about",
  imports: [TranslocoPipe, Avatar, Button, Icon],
  templateUrl: "./about.html",
  styleUrl: "./about.css",
})
export class About {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly team = team;
  readonly features = features;
  private readonly rows = features.flatMap((area) => area.layers.flatMap((layer) => layer.rows));
  readonly featureCount = this.rows.length;
  readonly memberFilters = team.map((member) => ({
    id: member.id,
    name: member.name.split(" ")[0],
    color: "person-" + member.letter.toLowerCase(),
    count: this.rows.filter((feature) => feature.owners.includes(member)).length,
  }));

  readonly selectedMember = computed(() => {
    const member = this.queryParams().get("member");
    return this.memberFilters.find((filter) => filter.id === member)?.id ?? null;
  });

  selectMember(member: string | null): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { member },
      queryParamsHandling: "merge",
      preserveFragment: true,
      scroll: "manual",
    });
  }

  isFaded(feature: Feature): boolean {
    const member = this.selectedMember();
    return member !== null && !feature.owners.some((owner) => owner.id === member);
  }
}
