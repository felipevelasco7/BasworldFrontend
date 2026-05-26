import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductAvailability,
  CreateProductDepotInput,
  UpdateProductAvailabilityInput,
  Depot,
} from "@/lib/types";
import {
  OFFERING_MODE_REVERSE_MAP,
  PRODUCT_STATUS_REVERSE_MAP,
  PRODUCT_TYPE_LABEL_TO_ENUM,
} from "@/lib/types/product";

export async function getProducts() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/products`);
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

export async function getFilterOptions() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/products/filteroptions`);

  if (!response.ok) {
    throw new Error("Failed to fetch filter options");
  }

  return response.json();
}

export async function getFilteredProducts(filters: Record<string, string>) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      const paramKey = key === "search" ? "name" : key;
      let paramValue = value;
      if (key === "status") paramValue = PRODUCT_STATUS_REVERSE_MAP[value] ?? value;
      if (key === "productType") paramValue = PRODUCT_TYPE_LABEL_TO_ENUM[value] ?? value;
      params.append(paramKey, paramValue);
    }
  });

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/products?${params.toString()}`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch filtered products");
  }

  return await response.json();
}

export async function getFilteredProductAvailability(
  filters: Record<string, string>,
): Promise<ProductAvailability[]> {
  const requestBody = {
    name: filters.productName || null,
    depotName: filters.depotName || null,
    available:
      filters.available === "Available" ? true : filters.available === "Unavailable" ? false : null,
    offeringMode: filters.offeringMode
      ? (OFFERING_MODE_REVERSE_MAP[filters.offeringMode] ?? filters.offeringMode)
      : null,
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/product-depots/filter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch filtered product availability");
  }

  const data = await response.json();
  return data.map((depot: Record<string, unknown>) => ({ ...depot, id: depot.depotId }));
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

export async function updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to update product");
  }

  return res.json() as Promise<Product>;
}

/**
 * Delete a product
 * TODO: Replace with real API call to backend
 */
export async function deleteProduct(id: string): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

  const res = await fetch(`${apiUrl}/products/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to delete product");
  }
}

export async function getProductById(id: string): Promise<Product> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/products/${id}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  return response.json();
}

export async function getProductAvailability(): Promise<ProductAvailability[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/product-depots/filter`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch product availability");
  }

  const data = await response.json();
  return data.map((depot: Record<string, unknown>) => ({ ...depot, id: depot.depotId }));
}

export async function getDepots(): Promise<Depot[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/depots`);

  if (!response.ok) {
    throw new Error("Failed to fetch depots");
  }

  return response.json();
}

export async function deleteProductAvailability(productId: string, depotId: string): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/product-depots/${productId}/${depotId}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to delete availability");
  }
}

export async function updateProductAvailability(
  productId: string,
  depotId: string,
  input: UpdateProductAvailabilityInput,
): Promise<ProductAvailability> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/product-depots/${productId}/${depotId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to update availability");
  }

  return res.json() as Promise<ProductAvailability>;
}

export async function createProductDepot(
  input: CreateProductDepotInput,
): Promise<ProductAvailability> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${apiUrl}/product-depots`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error((error as { message?: string }).message ?? "Failed to create availability");
  }

  return res.json() as Promise<ProductAvailability>;
}

export async function getActiveBrands(): Promise<{ id: number; name: string }[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/brands/active`);

  if (!response.ok) {
    throw new Error("Failed to fetch active brands");
  }

  return response.json();
}

export async function getActiveSuppliers(): Promise<{ id: number; name: string }[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const response = await fetch(`${apiUrl}/suppliers/active`);

  if (!response.ok) {
    throw new Error("Failed to fetch active suppliers");
  }

  return response.json();
}
