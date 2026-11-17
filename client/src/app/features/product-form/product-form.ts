import { Component, computed, inject, signal } from "@angular/core";
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { toSignal } from "@angular/core/rxjs-interop";
import { TranslocoPipe, TranslocoService } from "@jsverse/transloco";
import { ShopService } from "../../core/services/shop.service";
import { ToastService, toastTypes } from "../../core/services/toast.service";
import { CreateProductDto, Product } from "../../shared/models/product";
import { Button } from "../../shared/components/button/button";
import { IconButton } from "../../shared/components/icon-button/icon-button";
import { InputField } from "../../shared/directives/input";
import { Alert } from "../../shared/components/alert/alert";
import { Icon } from "../../shared/components/icon/icon";
import { Menu } from "../../shared/components/menu/menu";
import { SingleList } from "../../shared/components/lists/single-list/single-list";
import { SingleOption } from "../../shared/components/lists/single-list/single-option";
import { ProductItem } from "../shop/product-item/product-item";

// The API's limits (CreateProductDto.cs, ImageService.cs)
const NAME_MAX = 100;
const DESCRIPTION_MAX = 500;
const PHOTOS_MAX = 5;
const PHOTO_SIZE_MAX = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// At least one character that is not a space: the API refuses "   "
const NOT_BLANK = /\S/;

// One photo of the list: the picked file, and the address of its preview
type PhotoItem = { url: string; file: File };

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
    SingleList,
    SingleOption,
    ProductItem,
  ],
  templateUrl: "./product-form.html",
  styleUrl: "./product-form.css",
})
export class ProductForm {
  shopService = inject(ShopService);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private transloco = inject(TranslocoService);

  nameMax = NAME_MAX;
  descriptionMax = DESCRIPTION_MAX;
  photosMax = PHOTOS_MAX;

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
    type: new FormControl("", { validators: [Validators.required] }),
    brand: new FormControl("", {
      validators: [Validators.required, Validators.pattern(NOT_BLANK)],
    }),
    price: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01)],
    }),
    quantityInStock: new FormControl<number | null>(1, {
      validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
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
    };
  });

  // true when some picked files were left out (type, size, or more than 5)
  photosSkipped = signal(false);

  // true while the product is sent: the button waits
  saving = signal(false);

  // The text key of the message above the buttons (null: no message)
  error = signal<string | null>(null);

  constructor() {
    // The lists of the Type menu and the Brand suggestions
    this.shopService.getTypes();
    this.shopService.getBrands();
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
    const product = { ...fields, images: photos.map((photo) => photo.file) } as CreateProductDto;

    this.saving.set(true);
    this.error.set(null);
    this.shopService.createProduct(product).subscribe({
      next: (created) => {
        this.toastService.exposeToastEvent(this.transloco.translate("sell.published"), toastTypes.Success);
        this.router.navigate(["/shop", created.id]);
      },
      error: () => {
        this.saving.set(false);
        this.error.set("sell.saveError");
      },
    });
  }
}