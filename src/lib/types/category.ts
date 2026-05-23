import type { ProductType } from "./product";

export type CategoryStatus = "ACTIVE" | "ARCHIVED" | "DRAFT";

export interface Category {
  id: number;
  name: string;
  productType: ProductType;
  status: CategoryStatus;
  subcategories?: Subcategory[];
}

export interface Subcategory {
  id: number;
  name: string;
  categoryId: number;
  categoryName?: string;
  status: CategoryStatus;
}

export interface CreateCategoryInput {
  name: string;
  productType: ProductType;
  status?: CategoryStatus;
}

export interface UpdateCategoryInput {
  name: string;
  productType: ProductType;
  status?: CategoryStatus;
}

export interface CreateSubcategoryInput {
  name: string;
  categoryId: number;
  status: CategoryStatus;
}

export interface UpdateSubcategoryInput {
  name: string;
  categoryId: number;
  status: CategoryStatus;
}
