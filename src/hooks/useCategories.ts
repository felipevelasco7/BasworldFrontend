"use client";

import { useState, useCallback } from "react";
import type { Category, CreateCategoryInput, UpdateCategoryInput, Subcategory } from "@/lib/types";
import * as categoryApi from "@/lib/api/categories";
import { toast } from "sonner";

interface UseCategoriesReturn {
  categories: Category[];
  loading: boolean;
  error: string | null;
  fetchCategories: (productType?: string) => Promise<void>;
  createCategory: (input: CreateCategoryInput) => Promise<Category | null>;
  updateCategory: (id: number, input: UpdateCategoryInput) => Promise<Category | null>;
  deleteCategory: (id: number) => Promise<boolean>;
  toggleCategoryActive: (id: number, isActive: boolean) => Promise<Category | null>;
  patchSubcategory: (categoryId: number, updatedSub: Subcategory) => void;
  addSubcategoryToCategory: (categoryId: number, newSub: Subcategory) => void;
  removeSubcategoryFromCategory: (categoryId: number, subcategoryId: number) => void;
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async (productType?: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoryApi.getCategories(productType);
      setCategories(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error al cargar categorías";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createCategory = useCallback(async (input: CreateCategoryInput) => {
    try {
      const category = await categoryApi.createCategory(input);
      setCategories((prev) => [...prev, category]);
      toast.success("Category created successfully");
      return category;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error creating category";
      toast.error(message);
      return null;
    }
  }, []);

  const updateCategory = useCallback(async (id: number, input: UpdateCategoryInput) => {
    try {
      const updated = await categoryApi.updateCategory(id, input);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      toast.success("Category updated successfully");
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error updating category";
      toast.error(message);
      return null;
    }
  }, []);

  const deleteCategory = useCallback(async (id: number) => {
    try {
      await categoryApi.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted successfully");
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error deleting category";
      toast.error(message);
      return false;
    }
  }, []);

  const toggleCategoryActive = useCallback(async (id: number, isActive: boolean) => {
    try {
      const updated = isActive
        ? await categoryApi.activateCategory(id)
        : await categoryApi.deactivateCategory(id);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      toast.success(isActive ? "Category activated" : "Category deactivated");
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error changing category status";
      toast.error(message);
      return null;
    }
  }, []);

  const patchSubcategory = useCallback((categoryId: number, updatedSub: Subcategory) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              subcategories: (cat.subcategories ?? []).map((s) =>
                s.id === updatedSub.id ? updatedSub : s,
              ),
            }
          : cat,
      ),
    );
  }, []);

  const addSubcategoryToCategory = useCallback((categoryId: number, newSub: Subcategory) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? { ...cat, subcategories: [...(cat.subcategories ?? []), newSub] }
          : cat,
      ),
    );
  }, []);

  const removeSubcategoryFromCategory = useCallback((categoryId: number, subcategoryId: number) => {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              subcategories: (cat.subcategories ?? []).filter((s) => s.id !== subcategoryId),
            }
          : cat,
      ),
    );
  }, []);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryActive,
    patchSubcategory,
    addSubcategoryToCategory,
    removeSubcategoryFromCategory,
  };
}
