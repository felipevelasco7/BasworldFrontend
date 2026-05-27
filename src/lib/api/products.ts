import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
  ProductAvailability,
  CreateProductDepotInput,
  UpdateProductAvailabilityInput,
  FilterOptions,
} from "@/lib/types/product";
import {
  OFFERING_MODE_LABEL_TO_ENUM,
  PRODUCT_STATUS_LABEL_TO_ENUM,
  PRODUCT_TYPE_LABEL_TO_ENUM,
} from "@/lib/types/product";
import { apiUrl, handleResponse } from "./utils";

export async function getProducts(): Promise<Product[]> {
  const res = await fetch(apiUrl("/products"));
  return handleResponse<Product[]>(res, "Failed to fetch products");
}

export async function getProductById(id: string): Promise<Product> {
  const res = await fetch(apiUrl(`/products/${id}`));
  return handleResponse<Product>(res, "Failed to fetch product");
}

export async function getFilterOptions(): Promise<FilterOptions> {
  const res = await fetch(apiUrl("/products/filteroptions"));
  return handleResponse<FilterOptions>(res, "Failed to fetch filter options");
}

export async function getFilteredProducts(filters: Record<string, string>): Promise<Product[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      const paramKey = key === "search" ? "name" : key;
      let paramValue = value;
      if (key === "status") paramValue = PRODUCT_STATUS_LABEL_TO_ENUM[value] ?? value;
      if (key === "productType") paramValue = PRODUCT_TYPE_LABEL_TO_ENUM[value] ?? value;
      params.append(paramKey, paramValue);
    }
  });
  const res = await fetch(apiUrl(`/products?${params.toString()}`));
  return handleResponse<Product[]>(res, "Failed to fetch filtered products");
}

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const res = await fetch(apiUrl("/products"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Product>(res, "Failed to create product");
}

export async function updateProduct(id: string, input: UpdateProductInput): Promise<Product> {
  const res = await fetch(apiUrl(`/products/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Product>(res, "Failed to update product");
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(apiUrl(`/products/${id}`), { method: "DELETE" });
  await handleResponse<void>(res, "Failed to delete product");
}

export async function getProductAvailability(): Promise<ProductAvailability[]> {
  const res = await fetch(apiUrl("/product-depots"));
  return handleResponse<ProductAvailability[]>(res, "Failed to fetch product availability");
}

export async function getFilteredProductAvailability(
  filters: Record<string, string>,
): Promise<ProductAvailability[]> {
  const body = {
    name: filters.productName || null,
    depotName: filters.depotName || null,
    available:
      filters.available === "Available" ? true : filters.available === "Unavailable" ? false : null,
    offeringMode: filters.offeringMode
      ? (OFFERING_MODE_LABEL_TO_ENUM[filters.offeringMode] ?? filters.offeringMode)
      : null,
  };
  const res = await fetch(apiUrl("/product-depots/filter"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return handleResponse<ProductAvailability[]>(res, "Failed to fetch filtered availability");
}

export async function createProductDepot(
  input: CreateProductDepotInput,
): Promise<ProductAvailability> {
  const res = await fetch(apiUrl("/product-depots"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<ProductAvailability>(res, "Failed to create availability");
}



export async function deleteProductAvailability(productId: string, depotId: string): Promise<void> {
  const res = await fetch(apiUrl(`/product-depots/${productId}/${depotId}`), { method: "DELETE" });
  await handleResponse<void>(res, "Failed to delete availability");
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
  return handleResponse<ProductAvailability>(res, "Failed to update availability");
}

