"use client";

import { useState, useCallback } from "react";
import type {
  Subcategory,
  CreateSubcategoryInput,
  UpdateSubcategoryInput,
} from "@/lib/types";
import * as subcategoryApi from "@/lib/api/categories";
import { toast } from "sonner";

interface UseSubcategoriesReturn {
  subcategories: Subcategory[];
  loading: boolean;
  error: string | null;
  fetchSubcategories: (categoryId: number) => Promise<void>;
  createSubcategory: (input: CreateSubcategoryInput) => Promise<Subcategory | null>;
  updateSubcategory: (categoryId: number, subcategoryId: number, input: UpdateSubcategoryInput) => Promise<Subcategory | null>;
  deleteSubcategory: (categoryId: number, subcategoryId: number) => Promise<boolean>;
}

export function useSubcategories(): UseSubcategoriesReturn {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSubcategories = useCallback(async (categoryId: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await subcategoryApi.getSubcategoriesByCategory(categoryId);
      setSubcategories(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error loading subcategories";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createSubcategory = useCallback(
    async (input: CreateSubcategoryInput) => {
      try {
        const subcategory = await subcategoryApi.createSubcategory(input.categoryId, input);
        setSubcategories((prev) => [...prev, subcategory]);
        toast.success("Subcategory created successfully");
        return subcategory;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Error creating subcategory";
        toast.error(message);
        return null;
      }
    },
    []
  );

  const updateSubcategory = useCallback(
    async (categoryId: number, subcategoryId: number, input: UpdateSubcategoryInput) => {
      try {
        const updated = await subcategoryApi.updateSubcategory(categoryId, subcategoryId, input);
        setSubcategories((prev) => prev.map((s) => (s.id === subcategoryId ? updated : s)));
        toast.success("Subcategory updated successfully");
        return updated;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Error updating subcategory";
        toast.error(message);
        return null;
      }
    },
    []
  );

  const deleteSubcategory = useCallback(async (categoryId: number, subcategoryId: number) => {
    try {
      await subcategoryApi.deleteSubcategory(categoryId, subcategoryId);
      setSubcategories((prev) => prev.filter((s) => s.id !== subcategoryId));
      toast.success("Subcategory deleted successfully");
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Error deleting subcategory";
      toast.error(message);
      return false;
    }
  }, []);

  return {
    subcategories,
    loading,
    error,
    fetchSubcategories,
    createSubcategory,
    updateSubcategory,
    deleteSubcategory,
  };
}