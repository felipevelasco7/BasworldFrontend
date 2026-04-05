export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";

export interface Product {
  id: number;
  name: string;
  description?: string;
  category?: string;
  status: ProductStatus;
  productType?: ProductType;
  createdAt: number;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  status: ProductStatus;
  productType: ProductType;
  category?: string;
}
