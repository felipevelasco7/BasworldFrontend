export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";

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
  category?: string;
  productType: ProductType;
  // Add other fields as needed when building the form
}

export type FilterOptions = {
  productTypes: ProductType[];
  statuses: ProductStatus[];
};
