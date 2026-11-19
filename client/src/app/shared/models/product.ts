
export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  images: ProductImage[];
  type: string;
  brand: string;
  quantityInStock: number;
}

// One photo of a product. The API sends them in order: the first is the main photo
export type ProductImage = {
  id: number;
  url: string;
}