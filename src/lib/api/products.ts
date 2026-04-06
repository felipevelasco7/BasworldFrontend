import type { Product, CreateProductInput } from "@/lib/types";
import { mockProducts } from "@/lib/mock";

/**
 * Get all products
 * TODO: Replace with real API call to backend
 * Example: return await fetch('/api/products').then(r => r.json())
 */

export async function getProducts() {
  const response = await fetch("http://localhost:8080/products");

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}
/**
 * Get a single product by ID
 * TODO: Replace with real API call to backend
 * Example: return await fetch(`/api/products/${id}`).then(r => r.json())
 */


export async function createProduct(input: CreateProductInput): Promise<Product> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/products/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to create product");
  }

  return res.json() as Promise<Product>;
}

/**
 * Update an existing product
 * TODO: Replace with real API call to backend
 */



/**
 * Delete a product
 * TODO: Replace with real API call to backend
 */
export async function deleteProduct(id: string): Promise<void> {
  //Mock implementation - in real implementation, this would delete the product
  return;
}
