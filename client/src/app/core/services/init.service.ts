import { inject, Service } from "@angular/core";
import { AccountService } from "./account.service";
import { catchError, of } from "rxjs";

/*	NOTE:
	init = services needed before webapp launches
*/
@Service()
export class InitService {
  private accountService = inject(AccountService);

  init() {
    return this.accountService.getUserInfo().pipe(catchError(() => of(null)));
  }
}
