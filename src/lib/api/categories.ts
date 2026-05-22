import type {
  Category,
  Subcategory,
  CreateCategoryInput,
  UpdateCategoryInput,
  CreateSubcategoryInput,
  UpdateSubcategoryInput,
} from "@/lib/types/category";
import { apiUrl, handleResponse } from "./utils";

export async function getCategories(productType?: string): Promise<Category[]> {
  const url = new URL(apiUrl("/categories"));
  if (productType) url.searchParams.append("productType", productType);
  const res = await fetch(url.toString(), { headers: { "Content-Type": "application/json" } });
  return handleResponse<Category[]>(res, "Failed to fetch categories");
}

export async function getCategoryById(id: number): Promise<Category> {
  const res = await fetch(apiUrl(`/categories/${id}`), {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Category>(res, "Failed to fetch category");
}

export async function createCategory(input: CreateCategoryInput): Promise<Category> {
  const res = await fetch(apiUrl("/categories"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Category>(res, "Failed to create category");
}

export async function updateCategory(id: number, input: UpdateCategoryInput): Promise<Category> {
  const res = await fetch(apiUrl(`/categories/${id}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Category>(res, "Failed to update category");
}

export async function deleteCategory(id: number): Promise<void> {
  const res = await fetch(apiUrl(`/categories/${id}`), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  await handleResponse<void>(res, "Failed to delete category");
}

export async function activateCategory(id: number): Promise<Category> {
  const res = await fetch(apiUrl(`/categories/${id}/activate`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Category>(res, "Failed to activate category");
}

export async function deactivateCategory(id: number): Promise<Category> {
  const res = await fetch(apiUrl(`/categories/${id}/deactivate`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Category>(res, "Failed to deactivate category");
}

export async function getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
  const res = await fetch(apiUrl(`/categories/${categoryId}/subcategories`), {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Subcategory[]>(res, "Failed to fetch subcategories");
}

export async function getSubcategoryById(
  categoryId: number,
  subcategoryId: number,
): Promise<Subcategory> {
  const res = await fetch(apiUrl(`/categories/${categoryId}/subcategories/${subcategoryId}`), {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Subcategory>(res, "Failed to fetch subcategory");
}

export async function createSubcategory(
  categoryId: number,
  input: CreateSubcategoryInput,
): Promise<Subcategory> {
  const res = await fetch(apiUrl(`/categories/${categoryId}/subcategories`), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Subcategory>(res, "Failed to create subcategory");
}

export async function updateSubcategory(
  categoryId: number,
  subcategoryId: number,
  input: UpdateSubcategoryInput,
): Promise<Subcategory> {
  const res = await fetch(apiUrl(`/categories/${categoryId}/subcategories/${subcategoryId}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Subcategory>(res, "Failed to update subcategory");
}

export async function deleteSubcategory(categoryId: number, subcategoryId: number): Promise<void> {
  const res = await fetch(apiUrl(`/categories/${categoryId}/subcategories/${subcategoryId}`), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  await handleResponse<void>(res, "Failed to delete subcategory");
}
