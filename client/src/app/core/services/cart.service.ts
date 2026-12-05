import { HttpClient, HttpContext, HttpErrorResponse } from "@angular/common/http";
import { computed, effect, inject, Injectable, linkedSignal, signal, untracked } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { catchError, defer, EMPTY, filter, map, Observable, Subscription, tap } from "rxjs";
import { environment } from "../../../environments/environment";
import { Cart, CartItem } from "../../shared/models/cart";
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

  private skipGlobalErrors = { context: new HttpContext().set(SKIP_ERROR_HANDLING, true) };
  private userId = computed(() => this.accountService.currentUser()?.id ?? null);
  private sessionNumber = 0;
  private currentLoadRequest?: Subscription;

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
      this.sessionNumber++;
      this.cancelActiveLoad();
      this.cartLoadError.set(false);

      if (!userId) {
        this.cart.set(null);
        return;
      }

      untracked(() => this.refreshCart());
    });

    this.signalrService.cartUpdated.subscribe(() => {
      if (this.userId()) {
        this.refreshCart();
      }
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
    this.currentLoadRequest = this.loadCart().subscribe();
  }

  private cancelActiveLoad() {
    this.currentLoadRequest?.unsubscribe();
    this.currentLoadRequest = undefined;
  }

  private applyLatestCart(cart: Cart) {
    const current = this.cart();
    if (current && cart.version < current.version) {
      return;
    }

    this.cart.set(cart);
    this.cartLoadError.set(false);
  }

  private loadCart(): Observable<Cart> {
    const userId = this.userId();
    const session = this.sessionNumber;
    const isStillSameSession = () => userId !== null && userId === this.userId() && session === this.sessionNumber;

    if (!userId) {
      return EMPTY;
    }

    this.cartLoadError.set(false);
    return this.http.get<Cart>(this.baseUrl + "cart", this.skipGlobalErrors).pipe(
      filter(() => isStillSameSession()),
      map((cart) => {
        this.applyLatestCart(cart);
        return this.cart();
      }),
      filter((cart) => cart !== null),
      catchError(() => {
        if (isStillSameSession()) {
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
    return this.sendUpdate(() =>
      this.http.post<Cart>(this.baseUrl + "cart/items", { productId, amount }, this.skipGlobalErrors),
    );
  }

  setQuantity(productId: number, quantity: number): Observable<Cart> {
    return this.sendUpdate(() =>
      this.http.put<Cart>(this.baseUrl + `cart/items/${productId}`, { quantity }, this.skipGlobalErrors),
    );
  }

  remove(productId: number): Observable<Cart> {
    return this.sendUpdate(() =>
      this.http.delete<Cart>(this.baseUrl + `cart/items/${productId}`, this.skipGlobalErrors),
    );
  }

  clear(): Observable<Cart> {
    return this.sendUpdate(() =>
      this.http.delete<Cart>(this.baseUrl + "cart", this.skipGlobalErrors),
    );
  }

  setDeliveryMethod(deliveryMethodId: number | null): Observable<Cart> {
    return this.sendUpdate(() =>
      this.http.put<Cart>(this.baseUrl + "cart/delivery-method", { deliveryMethodId }, this.skipGlobalErrors),
    );
  }

  private sendUpdate(request: () => Observable<Cart>): Observable<Cart> {
    return defer(() => {
      const userId = this.userId();
      const session = this.sessionNumber;
      if (!userId) {
        return EMPTY;
      }

      const isStillSameSession = () => userId === this.userId() && session === this.sessionNumber;
      return request().pipe(
        filter(() => isStillSameSession()),
        tap((updated) => {
          this.applyLatestCart(updated);
        }),
        catchError((error: HttpErrorResponse) => {
          if (isStillSameSession()) {
            this.showError(error);
          }
          return EMPTY;
        }),
      );
    });
  }

  private showError(error: HttpErrorResponse) {
    let key = "product.cartError";

    if (
      error.status === 400
      && (error.error?.code === "cartFull"
        || (typeof error.error === "string" && error.error.includes("cartFull")))
    ) {
      key = "product.cartFull";
    } else if (error.status === 401) {
      key = "errors.unauthorized";
    }

    this.toastService.exposeToastEvent(this.transloco.translate(key), toastTypes.Error);
  }
}
