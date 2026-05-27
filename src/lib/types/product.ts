import type { BadgeConfig } from "./shared";

export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";
export type OfferingMode = "MANDATORY" | "OPT_IN" | "OPT_OUT";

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

export type AvailabilityStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

export const AVAILABILITY_STATUS_LABELS: Record<AvailabilityStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export const AVAILABILITY_STATUS_CONFIG: Record<AvailabilityStatus, BadgeConfig> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};

export interface UpdateProductAvailabilityInput {
  stockQuantity: number;
  cost: number;
  price: number;
  available: boolean;
  status: AvailabilityStatus;
}

export interface CreateProductDepotInput {
  productId: number;
  depotId: number;
  stockQuantity: number;
  cost: number;
  price: number;
  available: boolean;
  status: AvailabilityStatus;
}

export type FilterOptions = {
  productTypes: ProductType[];
  statuses: ProductStatus[];
  categoryNames?: string[];
  subcategoryNames?: string[];
  depots: string[];
  availability: string[];
  offeringModes: OfferingMode[];
};

export type ProductAvailability = {
  id: number;
  productId: number;
  productName: string;
  productStatus: ProductStatus;
  depotId: number;
  depotName: string;
  depotLocation: string;
  stockQuantity: number;
  available: boolean;
  status?: AvailabilityStatus;
  offeringMode?: OfferingMode;
  cost?: number;
  price?: number;
};

// Labels: enum → display string
export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  PHYSICAL: "Physical",
  DOCUMENT: "Documents",
  SERVICE: "Services",
};

export const OFFERING_MODE_LABELS: Record<OfferingMode, string> = {
  MANDATORY: "Mandatory",
  OPT_IN: "Opt-in",
  OPT_OUT: "Opt-out",
};

// Reverse maps: display label → enum (used for filter params)
export const PRODUCT_STATUS_LABEL_TO_ENUM: Record<string, ProductStatus> = {
  Active: "ACTIVE",
  Draft: "DRAFT",
  Archived: "ARCHIVED",
};

export const PRODUCT_TYPE_LABEL_TO_ENUM: Record<string, ProductType> = {
  Physical: "PHYSICAL",
  Documents: "DOCUMENT",
  Services: "SERVICE",
};

export const OFFERING_MODE_LABEL_TO_ENUM: Record<string, OfferingMode> = {
  Mandatory: "MANDATORY",
  "Opt-in": "OPT_IN",
  "Opt-out": "OPT_OUT",
};

// Badge configs: enum → { variant, className }
export const PRODUCT_STATUS_CONFIG: Record<ProductStatus, BadgeConfig> = {
  ACTIVE: { variant: "secondary" },
  DRAFT: { variant: "outline", className: "border-none bg-status-draft-subtle text-status-draft" },
  ARCHIVED: { variant: "outline" },
};

export const PRODUCT_TYPE_CONFIG: Record<ProductType, BadgeConfig> = {
  PHYSICAL: { variant: "outline" },
  SERVICE: { variant: "outline" },
  DOCUMENT: { variant: "outline" },
};

export const OFFERING_MODE_BADGE_CONFIG: Record<OfferingMode, BadgeConfig> = {
  MANDATORY: { className: "bg-badge-mandatory-bg text-badge-mandatory-fg border-none" },
  OPT_IN: { className: "bg-badge-opt-in-bg text-badge-opt-in-fg border-none" },
  OPT_OUT: { className: "bg-badge-opt-out-bg text-badge-opt-out-fg border-none" },
};
