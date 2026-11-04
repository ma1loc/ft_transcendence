import { Directive, input } from "@angular/core";

type SeparatorVariant = "full" | "short";

@Directive({
  selector: "hr[appSeparator]",
  host: {
    class: "app-separator",
    "[class.short]": "variant() === 'short'",
  },
})
export class Separator {
	// appSeparator -> full (default)
	// appSeparator=short -> short
  variant = input<SeparatorVariant | "">("full", {
    alias: "appSeparator",
  });
}
