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
  const params = new URLSearchParams();
  if (productType) params.append("productType", productType);
  const query = params.toString();
  const res = await fetch(apiUrl(`/categories${query ? `?${query}` : ""}`), {
    headers: { "Content-Type": "application/json" },
  });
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

export async function getSubcategoriesByCategory(categoryId: number): Promise<Subcategory[]> {
  const res = await fetch(apiUrl("/subcategories"), {
    headers: { "Content-Type": "application/json" },
  });
  const all = await handleResponse<Subcategory[]>(res, "Failed to fetch subcategories");
  return all.filter((s) => s.categoryId === categoryId);
}

export async function getSubcategoryById(
  _categoryId: number,
  subcategoryId: number,
): Promise<Subcategory> {
  const res = await fetch(apiUrl(`/subcategories/${subcategoryId}`), {
    headers: { "Content-Type": "application/json" },
  });
  return handleResponse<Subcategory>(res, "Failed to fetch subcategory");
}

export async function createSubcategory(
  _categoryId: number,
  input: CreateSubcategoryInput,
): Promise<Subcategory> {
  const res = await fetch(apiUrl("/subcategories"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Subcategory>(res, "Failed to create subcategory");
}

export async function updateSubcategory(
  _categoryId: number,
  subcategoryId: number,
  input: UpdateSubcategoryInput,
): Promise<Subcategory> {
  const res = await fetch(apiUrl(`/subcategories/${subcategoryId}`), {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleResponse<Subcategory>(res, "Failed to update subcategory");
}

export async function deleteSubcategory(_categoryId: number, subcategoryId: number): Promise<void> {
  const res = await fetch(apiUrl(`/subcategories/${subcategoryId}`), {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  });
  await handleResponse<void>(res, "Failed to delete subcategory");
}
