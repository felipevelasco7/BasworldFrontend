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

export interface UpdateProductInput {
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
  offeringMode: OfferingMode;

  cost?: number;
  price?: number;
};

export interface Depot {
  id: number;
  name: string;
  location: string;
}

export interface CreateProductDepotInput {
  productId: number;
  depotId: number;
  stockQuantity: number;
  cost: number;
  price: number;
  available: boolean;
  offeringMode: OfferingMode;
}

export const PRODUCT_TYPE_REVERSE_MAP: Record<ProductType, string> = {
  PHYSICAL: "Physical",
  DOCUMENT: "Documents",
  SERVICE: "Services",
};

export const OFFERING_MODE_LABELS: Record<OfferingMode, string> = {
  MANDATORY: "Mandatory",
  OPT_IN: "Opt-in",
  OPT_OUT: "Opt-out",
};

export const OFFERING_MODE_REVERSE_MAP: Record<string, OfferingMode> = {
  Mandatory: "MANDATORY",
  "Opt-in": "OPT_IN",
  "Opt-out": "OPT_OUT",
};

export const PRODUCT_STATUS_REVERSE_MAP: Record<string, ProductStatus> = {
  Active: "ACTIVE",
  Draft: "DRAFT",
  Archived: "ARCHIVED",
};

export const PRODUCT_TYPE_LABEL_TO_ENUM: Record<string, ProductType> = {
  Physical: "PHYSICAL",
  Documents: "DOCUMENT",
  Services: "SERVICE",
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export interface UpdateProductAvailabilityInput {
  stockQuantity: number;
  cost: number;
  price: number;
  available: boolean;
  offeringMode: OfferingMode;
}
