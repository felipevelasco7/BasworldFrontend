import type { Product } from "@/lib/types";

export const mockProducts: Product[] = [
  {
    id: 1,
    name: "Product 1",
    description: "Description for product 1",
    category: "Category A",
    status: "ACTIVE",
    productType: "PHYSICAL",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Product 2",
    description: "Description for product 2",
    category: "Category B",
    status: "DRAFT",
    productType: "SERVICE",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];
