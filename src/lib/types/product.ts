export interface Product {
  id: number;
  name: string;
  description: string;
  category?: string;
  status: "active" | "inactive" | "draft";
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  description: string;
  category?: string;
  // Add other fields as needed when building the form
}
