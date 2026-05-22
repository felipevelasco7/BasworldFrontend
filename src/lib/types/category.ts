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
