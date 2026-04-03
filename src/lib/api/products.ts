import type { Product, CreateProductInput } from "@/lib/types";
import { mockProducts } from "@/lib/mock";

/**
 * Get all products
 * TODO: Replace with real API call to backend
 * Example: return await fetch('/api/products').then(r => r.json())
 */

export async function getProducts(): Promise<Product[]> {
  return mockProducts;
}

/**
 * Get a single product by ID
 * TODO: Replace with real API call to backend
 * Example: return await fetch(`/api/products/${id}`).then(r => r.json())
 */

export async function getProduct(id: number): Promise<Product | null> {
  const product = mockProducts.find((p) => p.id === id);
  return product || null;
}

/**
 * Create a new product
 * TODO: Replace with real API call to backend
 * Example:
 * return await fetch('/api/products', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify(input)
 * }).then(r => r.json())
 */

export async function createProduct(input: CreateProductInput): Promise<Product> {
  //Mock response
  const newProduct: Product = {
    id: Date.now(), //okay
    name: input.name,
    description: input.description,
    category: input.category ?? "Uncategorized",
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return newProduct;
}

/**
 * Update an existing product
 * TODO: Replace with real API call to backend
 */

export async function updateProduct(
  id: string,
  input: Partial<CreateProductInput>,
): Promise<Product> {
  // Mock response - in real implementation, this would update the product
  const existingProduct = await getProduct(Number(id));
  if (!existingProduct) {
    throw new Error("Product not found");
  }

  const updatedProduct: Product = {
    ...existingProduct,
    ...input,
    updatedAt: new Date().toISOString(),
  };

  return updatedProduct;
}

/**
 * Delete a product
 * TODO: Replace with real API call to backend
 */
export async function deleteProduct(id: string): Promise<void> {
  //Mock implementation - in real implementation, this would delete the product
  return;
}
