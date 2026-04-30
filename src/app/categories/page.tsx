"use client";

import { useEffect, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/components/categories/category-form";
import { CategoryTreeItem } from "@/components/categories/category-tree-item";
import type { CreateCategoryInput, Category, CreateSubcategoryInput, Subcategory } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function CategoriesPage() {
  const { categories, loading, fetchCategories, createCategory, deleteCategory, updateCategory } = useCategories();
  const { createSubcategory, deleteSubcategory } = useSubcategories();
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreateCategory = async (data: CreateCategoryInput) => {
    await createCategory(data);
    setShowForm(false);
  };

  const handleEditCategory = async (data: CreateCategoryInput) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, data);
      setEditingCategory(null);
      setShowForm(false);
      // Refetch para obtener cambios
      fetchCategories();
    }
  };

  const handleDeleteCategory = async () => {
    if (categoryToDelete) {
      await deleteCategory(categoryToDelete);
      setCategoryToDelete(null);
    }
  };

  const handleCreateSubcategory = async (
    categoryId: number,
    input: CreateSubcategoryInput
  ) => {
    await createSubcategory({ ...input, categoryId });
    // Refetch para obtener la subcategoría nueva
    fetchCategories();
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 p-9 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Organize products into a hierarchy of root categories and subcategories.
        </p>
      </div>

      {/* Top Actions */}
      <div className="flex justify-between items-center">
        <Button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(true);
          }}
          className="gap-2 bg-green-600 hover:bg-green-700"
        >
          <Plus className="w-4 h-4" />
          Create Category
        </Button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <Input
          placeholder="Search categories…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Category Tree */}
      <div className="border rounded-lg overflow-hidden bg-background">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No categories available
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredCategories.map((category) => (
              <CategoryTreeItem
                key={category.id}
                category={category}
                onEdit={(cat) => {
                  setEditingCategory(cat);
                  setShowForm(true);
                }}
                onDelete={(id) => setCategoryToDelete(id)}
                onToggleActive={(id, isActive) => {
                  // Implementar si es necesario
                }}
                onDeleteSubcategory={deleteSubcategory}
                onCreateSubcategory={handleCreateSubcategory}
                onEditSubcategory={(categoryId, subcategory) => {
                  console.log("Edit subcategory:", categoryId, subcategory);
                  // Aquí puedes implementar la edición de subcategoría si lo necesitas
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modal Overlay - Create/Edit Category */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-96 shadow-lg border border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {editingCategory ? "Edit Category" : "Create Category"}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingCategory(null);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <CategoryForm
              onSubmit={editingCategory ? handleEditCategory : handleCreateCategory}
              isLoading={loading}
              initialData={editingCategory || undefined}  // ← Paso los datos iniciales
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={categoryToDelete !== null} onOpenChange={() => setCategoryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All subcategories will also be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteCategory} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}