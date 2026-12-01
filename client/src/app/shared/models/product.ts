
export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  images: ProductImage[];
  type: string;
  brand: string;
  quantityInStock: number;
  // The seller's user id. null for the products of the seed data
  ownerId: string | null;
}

// What the hub sends when a product is created, changed or deleted
export type ProductEvent = {
  id: number;
  ownerId: string | null;
};

// One photo of a product. The API sends them in order: the first is the main photo
export type ProductImage = {
  id: number;
  url: string;
}

// What POST products sends (CreateProductDto in the API): the fields and 1 to 5 photo files
export type CreateProductDto = {
  name: string;
  description: string;
  price: number;
  type: string;
  brand: string;
  quantityInStock: number;
  images: File[];
};

// What PUT products/{id} sends (UpdateProductDto in the API): the same, plus
// the saved photos to delete, and the ids of the photos kept, in order
export type UpdateProductDto = CreateProductDto & {
  removeImageIds: number[];
  imageOrder: number[];
};