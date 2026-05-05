export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";
export type OfferingMode = "MANDATORY" | "OPT_IN" | "OPT_OUT";

export interface Product {
  id: number;
  name: string;
  description?: string;
  category?: string;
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
  category?: string;
}

export interface UpdateProductInput {
  name: string;
  description?: string;
  status: ProductStatus;
  productType: ProductType;
  category?: string;
}

export type FilterOptions = {
  productTypes: ProductType[];
  statuses: ProductStatus[];

  depots: string[];
  availability: string[];
  offeringModes: OfferingMode[];
};

export type ProductAvailability = {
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

export interface UpdateProductAvailabilityInput {
  stockQuantity: number;
  available: boolean;
  offeringMode: OfferingMode;
}
