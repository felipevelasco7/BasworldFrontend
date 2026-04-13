export type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";
export type ProductType = "PHYSICAL" | "SERVICE" | "DOCUMENT";

export interface Product {
  id: number;
  name: string;
  description?: string;
  category?: string;
<<<<<<< HEAD
  productType?: string;
  status: "active" | "inactive" | "draft";
=======
  status: ProductStatus;
  productType: ProductType;
>>>>>>> 397ccb9 (view product details, added clicking to the product rows)
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  description?: string;
  status: ProductStatus;
  productType: ProductType;
  category?: string;
  productType?: string;
  // Add other fields as needed when building the form
}

export type FilterOptions = {
  productTypes: ProductType[];
  statuses: ProductStatus[];
};
