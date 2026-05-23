import type { ProductType } from "./product";
import type { BadgeConfig } from "./shared";

export type CategoryStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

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

// Labels: enum → display string
export const CATEGORY_STATUS_LABELS: Record<CategoryStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

// Reverse map: display label → enum
export const CATEGORY_STATUS_LABEL_TO_ENUM: Record<string, CategoryStatus> = {
  Active: "ACTIVE",
  Draft: "DRAFT",
  Archived: "ARCHIVED",
};

// Badge config: enum → { variant, className }
export const CATEGORY_STATUS_CONFIG: Record<CategoryStatus, BadgeConfig> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};
