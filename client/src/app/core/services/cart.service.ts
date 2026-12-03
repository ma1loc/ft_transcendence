import { HttpClient, HttpContext, HttpErrorResponse } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal, signal, untracked } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { catchError, defer, EMPTY, filter, map, Observable, of, switchMap, tap } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart, CartAction, CartItem } from "../../shared/models/cart";
import { User } from "../../shared/models/user";
import { SKIP_ERROR_HANDLING } from "../interceptors/error-interceptor";
import { AccountService } from "./account.service";
import { ToastService, toastTypes } from "./toast.service";

@Injectable({ providedIn: "root" })
export class CartService {
  private http = inject(HttpClient);
  private accountService = inject(AccountService);
  private baseUrl = environment.ApiUrl;
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  private localErrors = { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) };
  private cartLoadRetry = signal(0);
  cartLoadError = signal(false);

  cart = linkedSignal<User | null, Cart | null>({
    source: this.accountService.currentUser,
    computation: () => null,
  });

  items = computed<CartItem[]>(() => this.cart()?.items ?? []);
  count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  constructor() {
    effect((onCleanup) => {
      if (!this.accountService.currentUser()) {
        this.cartLoadError.set(false);
        return;
      }
      this.cartLoadRetry();

      const request = untracked(() => this.loadCart().subscribe());
      onCleanup(() => request.unsubscribe());
    });
  }

  private loadCart(): Observable<Cart> {
    const user = this.accountService.currentUser();
    const previousCart = this.cart();
    const stillCurrent = () => user === this.accountService.currentUser() && previousCart === this.cart();

    this.cartLoadError.set(false);
    return this.http.get<Cart>(this.baseUrl + "cart", this.localErrors).pipe(
      filter(() => user === this.accountService.currentUser()),
      map((cart) => {
        if (stillCurrent()) {
          this.cart.set(cart);
        }
        return this.cart();
      }),
      filter((cart) => cart !== null),
      catchError(() => {
        if (stillCurrent()) {
          this.cartLoadError.set(true);
        }
        return EMPTY;
      }),
    );
  }

  retryLoadCart() {
    this.cartLoadRetry.update((attempt) => attempt + 1);
  }

  quantityOf(productId: number) {
    return this.items().find((item) => item.productId === productId)?.quantity ?? 0;
  }

  add(productId: number, amount: number): Observable<Cart> {
    return this.sendCommand({ type: "add", productId, amount });
  }

  setQuantity(productId: number, quantity: number): Observable<Cart> {
    return this.sendCommand({ type: "setQuantity", productId, quantity });
  }

  remove(productId: number): Observable<Cart> {
    return this.sendCommand({ type: "remove", productId });
  }

  clear(): Observable<Cart> {
    return this.sendCommand({ type: "clear" });
  }

  setDeliveryMethod(deliveryMethodId: number | null): Observable<Cart> {
    return this.sendCommand({ type: "setDeliveryMethod", deliveryMethodId });
  }

  private sendCommand(action: CartAction): Observable<Cart> {
    return defer(() => {
      const user = this.accountService.currentUser();
      if (!user) {
        return EMPTY;
      }

      const current = this.cart();
      const cart = current ? of(current) : this.loadCart();
      return cart.pipe(
        switchMap(({ revision }) => this.http.post<Cart>(
          this.baseUrl + "cart/commands",
          { ...action, expectedRevision: revision },
          this.localErrors,
        )),
        filter(() => user === this.accountService.currentUser()),
        tap((updated) => {
          this.cart.set(updated);
          this.cartLoadError.set(false);
        }),
        catchError((error: HttpErrorResponse) => {
          if (user === this.accountService.currentUser()) {
            this.showCommandError(error);
          }
          return EMPTY;
        }),
      );
    });
  }

  private showCommandError(error: HttpErrorResponse) {
    let key = "product.cartError";
    let type = toastTypes.Error;

    if (error.status === 409) {
      const cart = error.error as Cart;
      if (cart && Array.isArray(cart.items)) {
        this.cart.set(cart);
        this.cartLoadError.set(false);
      }
      key = "product.cartConflict";
      type = toastTypes.Warning;
    } else if (error.status === 400 && error.error?.code === "cartFull") {
      key = "product.cartFull";
    } else if (error.status === 401) {
      key = "errors.unauthorized";
    }

    this.toastService.exposeToastEvent(this.transloco.translate(key), type);
  }
}
