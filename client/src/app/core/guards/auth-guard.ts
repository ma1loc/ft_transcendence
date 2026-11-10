import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AccountService } from "../services/account.service";

// function type -> (CanActivateFn)
export const authGuard: CanActivateFn = (_route, state) => {
  const accountService = inject(AccountService);
  const router = inject(Router);

  if (accountService.currentUser()) return true;

  return router.createUrlTree(["/account/login"], {
    queryParams: { returnUrl: state.url },
  });
};
