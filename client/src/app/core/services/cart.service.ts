import { HttpClient, HttpContext, HttpErrorResponse } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal, signal, untracked } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { catchError, defer, EMPTY, filter, map, Observable, of, Subscription, switchMap, tap } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart, CartAction, CartItem } from "../../shared/models/cart";
import { SKIP_ERROR_HANDLING } from "../interceptors/error-interceptor";
import { AccountService } from "./account.service";
import { SignalrService } from "./signalr.service";
import { ToastService, toastTypes } from "./toast.service";

@Injectable({ providedIn: "root" })
export class CartService {
  private http = inject(HttpClient);
  private accountService = inject(AccountService);
  private signalrService = inject(SignalrService);
  private baseUrl = environment.ApiUrl;
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  private localErrors = { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) };
  private userId = computed(() => this.accountService.currentUser()?.id ?? null);
  private accountEpoch = 0;
  private cartVersion = 0;
  private activeLoad?: Subscription;

  cartLoadError = signal(false);

  cart = linkedSignal<string | null, Cart | null>({
    source: this.userId,
    computation: () => null,
  });

  items = computed<CartItem[]>(() => this.cart()?.items ?? []);
  count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  constructor() {
    effect(() => {
      const userId = this.userId();
      this.accountEpoch++;
      this.cartVersion++;
      this.cancelActiveLoad();
      this.cartLoadError.set(false);

      if (!userId) {
        this.cart.set(null);
        return;
      }

      untracked(() => this.refreshCart());
    });

    this.signalrService.cartUpdated.subscribe((event) => {
      if (!this.userId()) {
        return;
      }

      const currentCart = this.cart();
      if (currentCart && event && event.revision === currentCart.revision) {
        return;
      }

      this.refreshCart();
    });

    this.signalrService.reconnected.subscribe(() => {
      this.refreshCart();
    });

    this.signalrService.productUpdated.subscribe((event) => {
      this.refreshIfInCart(event.id);
    });

    this.signalrService.productDeleted.subscribe((event) => {
      this.refreshIfInCart(event.id);
    });
  }

  private refreshIfInCart(productId: number) {
    const inCart = this.items().some((item) => item.productId === productId);
    if (inCart) {
      this.refreshCart();
    }
  }

  refreshCart() {
    if (!this.userId()) {
      return;
    }

    this.cancelActiveLoad();
    this.activeLoad = this.loadCart().subscribe();
  }

  private cancelActiveLoad() {
    this.activeLoad?.unsubscribe();
    this.activeLoad = undefined;
  }

  private acceptCart(cart: Cart) {
    this.cartVersion++;
    this.cart.set(cart);
    this.cartLoadError.set(false);
  }

  private loadCart(): Observable<Cart> {
    const userId = this.userId();
    const epoch = this.accountEpoch;
    const version = this.cartVersion;
    const isSameAccount = () => userId !== null && userId === this.userId() && epoch === this.accountEpoch;
    const isCurrentLoad = () => isSameAccount() && version === this.cartVersion;

    if (!userId) {
      return EMPTY;
    }

    this.cartLoadError.set(false);
    return this.http.get<Cart>(this.baseUrl + "cart", this.localErrors).pipe(
      filter(() => isSameAccount()),
      map((cart) => {
        if (isCurrentLoad()) {
          this.acceptCart(cart);
        }
        return this.cart();
      }),
      filter((cart) => cart !== null),
      catchError(() => {
        if (isCurrentLoad()) {
          this.cartLoadError.set(true);
        }
        return EMPTY;
      }),
    );
  }

  retryLoadCart() {
    this.refreshCart();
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
      const userId = this.userId();
      const epoch = this.accountEpoch;
      if (!userId) {
        return EMPTY;
      }

      const isSameAccount = () => userId === this.userId() && epoch === this.accountEpoch;
      const current = this.cart();
      const cart = current ? of(current) : this.loadCart();
      return cart.pipe(
        switchMap(({ revision }) => this.http.post<Cart>(
          this.baseUrl + "cart/commands",
          { ...action, expectedRevision: revision },
          this.localErrors,
        )),
        filter(() => isSameAccount()),
        tap((updated) => {
          this.acceptCart(updated);
        }),
        catchError((error: HttpErrorResponse) => {
          if (isSameAccount()) {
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
        this.acceptCart(cart);
      }
      key = "product.cartConflict";
      type = toastTypes.Warning;
    } else if (
      error.status === 400
      && (error.error?.code === "cartFull"
        || (typeof error.error === "string" && error.error.includes("cartFull")))
    ) {
      key = "product.cartFull";
    } else if (error.status === 401) {
      key = "errors.unauthorized";
    }

    this.toastService.exposeToastEvent(this.transloco.translate(key), type);
  }
}
