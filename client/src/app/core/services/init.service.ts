import { inject, Service } from "@angular/core";
import { AccountService } from "./account.service";
import { firstValueFrom } from "rxjs";

@Service()
export class InitService {
  private accountService = inject(AccountService);

  async init() {
    try {
		const status = await firstValueFrom(this.accountService.getAuthStatus());
		if (status.isAuthenticated)
			await firstValueFrom(this.accountService.getUserInfo())
    } catch {}
  }
}
