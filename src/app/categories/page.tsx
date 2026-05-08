"use client";

import { useEffect, useMemo, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/components/categories/category-form";
import { SubcategoryForm } from "@/components/categories/subcategory-form";
import type {
  CreateCategoryInput,
  Category,
  CreateSubcategoryInput,
  Subcategory,
  UpdateSubcategoryInput,
} from "@/lib/types";
import { PRODUCT_TYPE_LABEL_TO_ENUM } from "@/lib/types/product";
import type { FilterOptions } from "@/lib/types";
import { Button } from "@/components/ui/button";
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
import SearchFilter from "@/components/shared/productfilter";
import type { Column } from "@/components/shared/datatable";
import { ProductTypeTreeSection } from "@/components/categories/product-type-tree-section";

export default function CategoriesPage() {
  const { categories, loading, fetchCategories, createCategory, deleteCategory, updateCategory } =
    useCategories();
  const {
    createSubcategory: createSubcategoryApi,
    updateSubcategory,
    deleteSubcategory,
  } = useSubcategories();
  //const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null);

  // Subcategory modal state
  const [showSubcategoryForm, setShowSubcategoryForm] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<{
    categoryId: number;
    subcategory: Subcategory;
  } | null>(null);
  const [creatingSubcategoryForCategoryId, setCreatingSubcategoryForCategoryId] = useState<
    number | null
  >(null);
  const [subcategoryToDelete, setSubcategoryToDelete] = useState<{
    categoryId: number;
    subcategoryId: number;
  } | null>(null);

  const [filters, setFilters] = useState<Record<string, string>>({});
  const categoryColumns: Column<Category>[] = [
    {
      key: "name",
      header: "Name",
      filterable: false,
    },
    {
      key: "productType",
      header: "Product Type",
      filterable: true,
      displayType: "badge",
    },
    {
      key: "isActive",
      header: "Status",
      filterable: true,
      displayType: "badge",
      getBadgeVariant: (cat) => (cat.isActive ? "default" : "secondary"),
    },
  ];
  const filterOptions = {
    productTypes: ["PHYSICAL", "DOCUMENT", "SERVICE"],
    statuses: ["Active", "Inactive"],
    depots: [],
    availability: [],
    offeringModes: [],
  } as unknown as FilterOptions;

  const filteredCategories = useMemo(() => {
    return categories
      .filter((cat) => {
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          const categoryMatches = cat.name.toLowerCase().includes(searchLower);
          const subcategoryMatches = (cat.subcategories ?? []).some((sub) =>
            sub.name.toLowerCase().includes(searchLower),
          );

          if (!categoryMatches && !subcategoryMatches) {
            return false;
          }
        }

        if (filters.productType) {
          const enumValue = PRODUCT_TYPE_LABEL_TO_ENUM[filters.productType] ?? filters.productType;
          if (enumValue !== cat.productType) return false;
        }

        if (filters.isActive) {
          const isActive = filters.isActive === "Active";
          if (cat.isActive !== isActive) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, filters]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const [initialCategoryData, setInitialCategoryData] = useState<CreateCategoryInput | null>(null);

  const handleCreateCategory = async (data: CreateCategoryInput) => {
    await createCategory(data);
    setShowForm(false);
  };

  const handleCreateCategoryForProductType = (productType: string) => {
    setEditingCategory(null);
    setInitialCategoryData({
      name: "",
      productType: productType as "PHYSICAL" | "DOCUMENT" | "SERVICE",
      isActive: true,
    });
    setShowForm(true);
  };

  const handleEditCategory = async (data: CreateCategoryInput) => {
    if (editingCategory) {
      await updateCategory(editingCategory.id, data);
      setEditingCategory(null);
      setShowForm(false);
      await fetchCategories();
    }
  };

  const handleDeleteCategory = async () => {
    if (categoryToDelete) {
      await deleteCategory(categoryToDelete);
      setCategoryToDelete(null);
      await fetchCategories();
    }
  };

  const handleCreateOrEditSubcategory = async (
    data: CreateSubcategoryInput | UpdateSubcategoryInput,
  ) => {
    if (editingSubcategory) {
      await updateSubcategory(
        editingSubcategory.categoryId,
        editingSubcategory.subcategory.id,
        data as UpdateSubcategoryInput,
      );
    } else if (creatingSubcategoryForCategoryId) {
      await createSubcategoryApi({
        ...data,
        categoryId: creatingSubcategoryForCategoryId,
      } as CreateSubcategoryInput);
    }
    setShowSubcategoryForm(false);
    setEditingSubcategory(null);
    setCreatingSubcategoryForCategoryId(null);
    await fetchCategories();
  };

  const handleDeleteSubcategory = async () => {
    if (subcategoryToDelete) {
      await deleteSubcategory(subcategoryToDelete.categoryId, subcategoryToDelete.subcategoryId);
      setSubcategoryToDelete(null);
      await fetchCategories();
    }
  };

  const handleSearchChange = (searchTerm: string) => {
    if (!searchTerm) {
      const updatedFilters = { ...filters };
      delete updatedFilters.search;
      setFilters(updatedFilters);
      return;
    }
    setFilters({ ...filters, search: searchTerm });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Categories</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Organize products into a hierarchy of root categories and subcategories.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(true);
          }}
          className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
        >
          <Plus size={14} strokeWidth={2.5} />
          Create Category
        </Button>
      </div>

      {/* Search */}
      <SearchFilter
        columns={categoryColumns}
        filters={filters}
        filterOptions={filterOptions}
        onFiltersChange={setFilters}
        onSearchChange={handleSearchChange}
      />

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredCategories.length} of {categories.length} categories
      </div>

      {/* Category Tree */}
      <div className="border rounded-lg overflow-hidden bg-background">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {categories.length === 0
              ? "No categories available"
              : "No categories match your filters"}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {Array.from(new Map(filteredCategories.map((cat) => [cat.productType, cat])).entries())
              .sort(([typeA], [typeB]) => typeA.localeCompare(typeB))
              .map(([productType]) => {
                const categoriesForType = filteredCategories.filter(
                  (cat) => cat.productType === productType,
                );
                return (
                  <ProductTypeTreeSection
                    key={productType}
                    productType={productType}
                    categories={categoriesForType}
                    onEditCategory={(cat) => {
                      setEditingCategory(cat);
                      setShowForm(true);
                    }}
                    onDeleteCategory={(id) => setCategoryToDelete(id)}
                    onDeleteSubcategory={(categoryId, subcategoryId) =>
                      setSubcategoryToDelete({ categoryId, subcategoryId })
                    }
                    onCreateSubcategory={(categoryId) => {
                      setCreatingSubcategoryForCategoryId(categoryId);
                      setEditingSubcategory(null);
                      setShowSubcategoryForm(true);
                    }}
                    onEditSubcategory={(categoryId, subcategory) => {
                      setEditingSubcategory({ categoryId, subcategory });
                      setCreatingSubcategoryForCategoryId(null);
                      setShowSubcategoryForm(true);
                    }}
                    onCreateCategory={handleCreateCategoryForProductType}
                  />
                );
              })}
          </div>
        )}
      </div>

      {/* Modal - Create/Edit Category */}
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
              initialData={editingCategory || initialCategoryData || undefined}
            />
          </div>
        </div>
      )}

      {/* Modal - Create/Edit Subcategory */}
      {showSubcategoryForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-96 shadow-lg border border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {editingSubcategory ? "Edit Subcategory" : "Create Subcategory"}
              </h2>
              <button
                onClick={() => {
                  setShowSubcategoryForm(false);
                  setEditingSubcategory(null);
                  setCreatingSubcategoryForCategoryId(null);
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SubcategoryForm
              categories={categories}
              defaultCategoryId={
                editingSubcategory?.categoryId || creatingSubcategoryForCategoryId || undefined
              }
              defaultName={editingSubcategory?.subcategory.name || ""}
              defaultIsActive={editingSubcategory?.subcategory.isActive ?? true}
              onSubmit={handleCreateOrEditSubcategory}
              onCancel={() => {
                setShowSubcategoryForm(false);
                setEditingSubcategory(null);
                setCreatingSubcategoryForCategoryId(null);
              }}
              isLoading={loading}
              isEditing={!!editingSubcategory}
            />
          </div>
        </div>
      )}

      {/* Delete Category Dialog */}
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
            <AlertDialogAction
              onClick={handleDeleteCategory}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Subcategory Dialog */}
      <AlertDialog
        open={subcategoryToDelete !== null}
        onOpenChange={() => setSubcategoryToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subcategory?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSubcategory}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
