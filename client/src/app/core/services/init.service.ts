import { inject, Service } from "@angular/core";
import { AccountService } from "./account.service";
import { SignalrService } from "./signalr.service";
import { firstValueFrom } from "rxjs";

@Service()
export class InitService {
  private accountService = inject(AccountService);
  // Created here, so it watches the user from the start
  private signalrService = inject(SignalrService);

  async init() {
    try {
		const status = await firstValueFrom(this.accountService.getAuthStatus());
		if (status.isAuthenticated)
			await firstValueFrom(this.accountService.getUserInfo())
    } catch {}
  }
}
