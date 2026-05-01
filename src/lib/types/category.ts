import type { ProductType } from "./product";

export interface Category {
  id: number;
  name: string;
  productType: ProductType;
  isActive: boolean;
  subcategories?: Subcategory[];
}

export interface Subcategory {
  id: number;
  name: string;
  categoryId: number;
  categoryName?: string;
  isActive: boolean;
}

export interface CreateCategoryInput {
  name: string;
  productType: ProductType;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  name: string;
  productType: ProductType;
  isActive?: boolean;
}

export interface CreateSubcategoryInput {
  name: string;
  categoryId: number;
  isActive: boolean;
}

export interface UpdateSubcategoryInput {
  name: string;
  categoryId: number;
  isActive: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp?: string;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string>;
}

export const PRODUCT_TYPES: Record<ProductType, string> = {
  PHYSICAL: "Physical Product",
  DOCUMENT: "Document",
  SERVICE: "Service",
};
