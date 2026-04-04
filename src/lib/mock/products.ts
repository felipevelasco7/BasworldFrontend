import type { Product } from "@/lib/types";

<<<<<<< HEAD
export const mockProducts: Product[] = [];
=======
export async function getProduct(id: string): Promise<Product | null> {
  const normalizedId = id.trim();
  const product = mockProducts.find((p) => p.id.trim() === normalizedId);
  return product || null;
}

export const mockProducts: Product[] = [
  {
    id: "1",
    name: "Cross-sell Insurance",
    description: "Insurance product used as a demo for the product detail page.",
    category: "Insurance",
    productType: "DOCUMENT",

    status: "draft",
    createdAt: "2026-04-04T10:00:00.000Z",
    updatedAt: "2026-04-04T10:00:00.000Z",
  },  
  {
    id: "2",
    name: "Goodyear Tires ",
    description: " Tires product used as a demo for the product detail page.",
    category: "Truck parts",
    productType: "PHYSICAL",
    status: "active",
    createdAt: "2026-05-02T10:00:00.000Z",
    updatedAt: "2026-05-02T10:00:00.000Z",
  },
];
>>>>>>> 1005711 (view product details work by url products/[id])
