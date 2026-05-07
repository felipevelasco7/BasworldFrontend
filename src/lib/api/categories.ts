import type {
  Category,
  Subcategory,
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateSubcategoryInput,
  UpdateSubcategoryInput,
  ApiError,
} from "@/lib/types";



class ApiClientError extends Error {
  constructor(
    public status: number,
    public errors?: Record<string, string>,
    message?: string,
  ) {
    super(message || `API Error: ${status}`);
    this.name = "ApiClientError";
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    try {
      const error: ApiError = await response.json();
      throw new ApiClientError(
        response.status,
        error.errors,
        error.message || `HTTP ${response.status}`,
      );
    } catch (e) {
      if (e instanceof ApiClientError) throw e;
      throw new ApiClientError(response.status, undefined, "Unknown error");
    }
  }
  return response.json();
}

export async function getCategories(productType?: string): Promise<Category[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const url = new URL(CATEGORIES_ENDPOINT);
  if (productType) {
    url.searchParams.append("productType", productType);
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<Category[]>(response);
}

export async function getCategoryById(id: number): Promise<Category> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<Category>(response);
}

export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(CATEGORIES_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return handleResponse<Category>(response);
}

export async function updateCategory(id: number, input: UpdateCategoryInput): Promise<Category> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return handleResponse<Category>(response);
}

export async function deleteCategory(id: number): Promise<void> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    await handleResponse<void>(response);
  }
}

export async function activateCategory(id: number): Promise<Category> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}/activate`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<Category>(response);
}

export async function deactivateCategory(id: number): Promise<Category> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${id}/deactivate`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<Category>(response);
}

export async function getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${categoryId}/subcategories`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<Subcategory[]>(response);
}

export async function getSubcategoryById(
  categoryId: number,
  subcategoryId: number,
): Promise<Subcategory> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(
    `${CATEGORIES_ENDPOINT}/${categoryId}/subcategories/${subcategoryId}`,
    {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    },
  );

  return handleResponse<Subcategory>(response);
}

export async function createSubcategory(
  categoryId: number,
  input: CreateSubcategoryInput,
): Promise<Subcategory> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(`${CATEGORIES_ENDPOINT}/${categoryId}/subcategories`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return handleResponse<Subcategory>(response);
}

export async function updateSubcategory(
  categoryId: number,
  subcategoryId: number,
  input: UpdateSubcategoryInput,
): Promise<Subcategory> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(
    `${CATEGORIES_ENDPOINT}/${categoryId}/subcategories/${subcategoryId}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    },
  );

  return handleResponse<Subcategory>(response);
}

export async function deleteSubcategory(categoryId: number, subcategoryId: number): Promise<void> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const CATEGORIES_ENDPOINT = `${API_URL}/categories`;
  const response = await fetch(
    `${CATEGORIES_ENDPOINT}/${categoryId}/subcategories/${subcategoryId}`,
    {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    },
  );

  if (!response.ok) {
    await handleResponse<void>(response);
  }
}

export { ApiClientError };
