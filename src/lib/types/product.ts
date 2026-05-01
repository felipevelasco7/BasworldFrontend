import { Category } from "./category";

export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";

export interface Product {
  id: number;
  name: string;
  description?: string;
  categoryId?: number;
  categoryName?: string;
  subcategoryId?: number;
  subcategoryName?: string;
  status: ProductStatus;
  productType: ProductType;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  status: ProductStatus;
  productType: ProductType;
  categoryId: number;
  subcategoryId: number;
}

export interface UpdateProductInput {
  name: string;
  description?: string;
  status: ProductStatus;
  productType: ProductType;
  categoryId: number;
  subcategoryId: number;
}

export type FilterOptions = {
  productTypes: ProductType[];
  statuses: ProductStatus[];
  categoryNames?: string[];
  subcategoryNames?: string[];
};

export const PRODUCT_TYPE_REVERSE_MAP: Record<ProductType, string> = {
  PHYSICAL: "Physical",
  DOCUMENT: "Documents",
  SERVICE: "Services",
};
