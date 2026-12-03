import { Component, computed, inject, signal } from "@angular/core";
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { HttpErrorResponse } from "@angular/common/http";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { takeUntilDestroyed, toSignal } from "@angular/core/rxjs-interop";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { AccountService } from "../../core/services/account.service";
import { ConfirmationDialogService } from "../../core/services/confirmation-dialog.service";
import { DialogRequest, DialogType } from "../../shared/models/confirmation-dialog.model";
import { ToastService, toastTypes } from "../../core/services/toast.service";
import { CreateProductDto, Product } from "../../shared/models/product";
import { Button } from "../../shared/components/button/button";
import { IconButton } from "../../shared/components/icon-button/icon-button";
import { InputField } from "../../shared/directives/input";
import { Alert } from "../../shared/components/alert/alert";
import { Icon } from "../../shared/components/icon/icon";
import { Menu } from "../../shared/components/menu/menu";
import { SearchList } from "../../shared/components/lists/search-list/search-list";
import { ProductItem } from "../shop/product-item/product-item";

// The API's limits (CreateProductDto.cs, ImageService.cs)
const NAME_MAX = 100;
const DESCRIPTION_MAX = 500;
const PHOTOS_MAX = 5;
const PHOTO_SIZE_MAX = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// At least one character that is not a space: the API refuses "   "
const NOT_BLANK = /\S/;

// One photo of the list. A saved photo has its id, a picked file has the file
type PhotoItem = {
  url: string;
  file?: File;
  id?: number;
};

@Component({
  selector: "app-product-form",
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TranslocoPipe,
    Button,
    IconButton,
    InputField,
    Alert,
    Icon,
    Menu,
    SearchList,
    ProductItem,
  ],
  templateUrl: "./product-form.html",
  styleUrl: "./product-form.css",
})
export class ProductForm {
  shopService = inject(ShopService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private accountService = inject(AccountService);
  private confirmationDialogService = inject(ConfirmationDialogService);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  nameMax = NAME_MAX;
  descriptionMax = DESCRIPTION_MAX;
  photosMax = PHOTOS_MAX;
  readonly stockMax = 2_147_483_647;

  // The fields of CreateProductDto, with the API's rules
  form = new FormGroup({
    photos: new FormControl<PhotoItem[]>([], {
      nonNullable: true,
      validators: [Validators.required],
    }),
    name: new FormControl("", {
      validators: [Validators.required, Validators.pattern(NOT_BLANK), Validators.maxLength(NAME_MAX)],
    }),
    description: new FormControl("", {
      validators: [Validators.required, Validators.pattern(NOT_BLANK), Validators.maxLength(DESCRIPTION_MAX)],
    }),
    type: new FormControl("", {
      validators: [Validators.required, Validators.pattern(NOT_BLANK), Validators.maxLength(50)],
    }),
    brand: new FormControl("", {
      validators: [Validators.required, Validators.pattern(NOT_BLANK), Validators.maxLength(50)],
    }),
    price: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01), Validators.max(999999.99)],
    }),
    quantityInStock: new FormControl<number | null>(1, {
      validators: [
        Validators.required,
        Validators.min(1),
        Validators.max(this.stockMax),
        Validators.pattern(/^\d+$/),
      ],
    }),
  });

  // The form's values as a signal: the photos, the preview and the counts follow it
  values = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  // The photos in order: the first is the main photo
  photos = computed(() => this.values().photos ?? []);

  // The shop card as buyers will see it, filled from the form
  preview = computed<Product>(() => {
    const values = this.values();
    return {
      id: 0,
      name: values.name ?? "",
      description: values.description ?? "",
      price: values.price ?? 0,
      images: this.photos().map((photo) => ({ id: 0, url: photo.url })),
      type: values.type ?? "",
      brand: values.brand ?? "",
      quantityInStock: values.quantityInStock ?? 0,
      // No owner: the preview shows what a buyer sees
      ownerId: null,
    };
  });

  // true when some picked files were left out (type, size, or more than 5)
  photosSkipped = signal(false);

  // true while the product is sent: the button waits
  saving = signal(false);

  // The text key of the message above the buttons (null: no message)
  error = signal<string | null>(null);

  // true while the product is deleted: the Delete button waits
  deleting = signal(false);

  // true on /products/:id/edit
  isEdit = signal(false);

  // The product to edit. null on the new page, and while it loads
  product = signal<Product | null>(null);

  // true when the product to edit did not load
  loadError = signal(false);

  // Cancel goes back to the product page, or to the shop for a new product
  cancelLink = computed(() => {
    const product = this.product();
    return product ? ["/shop", product.id] : ["/shop"];
  });

  constructor() {
    // The lists of the Type and Brand menus
    this.shopService.getTypes();
    this.shopService.getBrands();

    // The id in the address: only on /products/:id/edit. Another id loads again
    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const id = params.get("id");
        if (id !== null) {
          this.isEdit.set(true);
          this.load(Number(id));
        }
      });
  }

  // Fills the form with the product and its saved photos
  private load(id: number) {
    this.product.set(null);
    this.loadError.set(false);

    // /products/abc/edit, /products/0/edit: no such product, no request
    if (!Number.isInteger(id) || id < 1) {
      this.router.navigateByUrl("/not-found");
      return;
    }

    this.shopService
      .getProduct(id)
      .subscribe({
        next: (product) => {
          // Not your product: for you, this edit page does not exist
          if (product.ownerId !== this.accountService.currentUser()?.id) {
            this.router.navigateByUrl("/not-found");
            return;
          }
          const photos = product.images.map((image) => ({
            id: image.id,
            url: image.url,
          }));
          this.form.setValue({
            photos: photos,
            name: product.name,
            description: product.description,
            type: product.type,
            brand: product.brand,
            price: product.price,
            quantityInStock: product.quantityInStock,
          });
          this.product.set(product);
        },
        // getProduct leaves its errors to us: 404 opens the 404 page
        error: (error: HttpErrorResponse) => {
          if (error.status === 404) {
            this.router.navigateByUrl("/not-found");
          } else {
            this.loadError.set(true);
          }
        },
      });
  }

  // true when the field is wrong and the user left it (or pressed Publish)
  showError(control: AbstractControl) {
    return control.invalid && control.touched;
  }

  // The files picked in the file window: only the photos the API takes, 5 at most
  addPhotos(input: HTMLInputElement) {
    const photos = [...this.form.controls.photos.value];
    let skipped = false;

    for (const file of Array.from(input.files ?? [])) {
      if (PHOTO_TYPES.includes(file.type) && file.size <= PHOTO_SIZE_MAX && photos.length < PHOTOS_MAX) {
        photos.push({ url: URL.createObjectURL(file), file });
      } else {
        skipped = true;
      }
    }

    this.form.controls.photos.setValue(photos);
    this.form.controls.photos.markAsTouched();
    this.photosSkipped.set(skipped);
    // Empty again: the same file can be picked again after a Remove
    input.value = "";
  }

  removePhoto(photo: PhotoItem) {
    // The browser can forget the preview of this file
    URL.revokeObjectURL(photo.url);
    this.form.controls.photos.setValue(this.form.controls.photos.value.filter((item) => item !== photo));
    this.form.controls.photos.markAsTouched();
    this.photosSkipped.set(false);
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set("sell.checkFields");
      return;
    }

    // The form is valid here: no field is empty
    const { photos, ...fields } = this.form.getRawValue();

    // The picked files, and the ids of the saved photos still in the list, in order
    const images: File[] = [];
    const imageOrder: number[] = [];
    for (const photo of photos) {
      if (photo.file) {
        images.push(photo.file);
      }
      if (photo.id) {
        imageOrder.push(photo.id);
      }
    }
    const values = {
      ...fields,
      images: images,
    } as CreateProductDto;

    this.saving.set(true);
    this.error.set(null);
    const product = this.product();

    if (product) {
      // The saved photos the user removed
      const removeImageIds = product.images
        .filter((image) => !imageOrder.includes(image.id))
        .map((image) => image.id);
      const changes = {
        ...values,
        removeImageIds: removeImageIds,
        imageOrder: imageOrder,
      };

      this.shopService
        .updateProduct(product.id, changes)
        .subscribe({
          next: () => this.saved(product.id, "sell.saved"),
          error: () => this.failed(),
        });
    } else {
      this.shopService
        .createProduct(values)
        .subscribe({
          next: (created) => this.saved(created.id, "sell.published"),
          error: () => this.failed(),
        });
    }
  }

  // A toast, then the product page
  private saved(id: number, key: string) {
    const text = this.transloco.translate(key);
    this.toastService.exposeToastEvent(text, toastTypes.Success);
    this.router.navigate(["/shop", id]);
  }

  private failed() {
    this.saving.set(false);
    this.error.set("sell.saveError");
  }

  // Asks first. Yes: deletes the product, then opens the shop
  deleteProduct() {
    const product = this.product();
    if (!product) {
      return;
    }

    const request: DialogRequest = {
      title: this.transloco.translate("sell.deleteConfirmTitle", { name: product.name }),
      message: this.transloco.translate("sell.deleteConfirmMessage"),
      iconName: "delete",
      cancelButtonLabel: this.transloco.translate("profile.cancel"),
      confirmButtonLabel: this.transloco.translate("sell.delete"),
      type: DialogType.danger,
    };

    this.confirmationDialogService.open(request, (answer) => {
      if (!answer) {
        return;
      }

      this.deleting.set(true);
      this.error.set(null);
      this.shopService
        .deleteProduct(product.id)
        .subscribe({
          next: () => {
            const text = this.transloco.translate("sell.deleted");
            this.toastService.exposeToastEvent(text, toastTypes.Success);
            this.router.navigateByUrl("/shop");
          },
          error: () => {
            this.deleting.set(false);
            this.error.set("sell.deleteError");
          },
        });
    });
  }
}
