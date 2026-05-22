"use client";

import { useEffect, useMemo, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/app/categories/_components/category-form";
import { SubcategoryForm } from "@/app/categories/_components/subcategory-form";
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
import { Plus } from "lucide-react";
import SearchFilter from "@/components/shared/productfilter";
import type { Column } from "@/components/shared/datatable";
import { ProductTypeTreeSection } from "@/app/categories/_components/product-type-tree-section";
import { PageHeader } from "@/components/shared/page-header";

export default function CategoriesPage() {
  const {
    categories,
    loading,
    fetchCategories,
    createCategory,
    deleteCategory,
    updateCategory,
    patchSubcategory,
    addSubcategoryToCategory,
    removeSubcategoryFromCategory,
  } = useCategories();
  const {
    createSubcategory: createSubcategoryApi,
    updateSubcategory,
    deleteSubcategory,
  } = useSubcategories();
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Subcategory modal state
  const [showSubcategoryForm, setShowSubcategoryForm] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<{
    categoryId: number;
    subcategory: Subcategory;
  } | null>(null);
  const [creatingSubcategoryForCategoryId, setCreatingSubcategoryForCategoryId] = useState<
    number | null
  >(null);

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
    const result = await createCategory(data);
    if (!result) return;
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
    if (!editingCategory) return;
    const result = await updateCategory(editingCategory.id, data);
    if (!result) return;
    setEditingCategory(null);
    setShowForm(false);
    // No fetchCategories() needed — hook already updated categories state immediately
  };

  const handleDeleteCategory = async (id: number) => {
    const success = await deleteCategory(id);
    if (!success) return;
    // Hook already removed the category from categories state
  };

  const handleDeleteSubcategory = async (categoryId: number, subcategoryId: number) => {
    const success = await deleteSubcategory(categoryId, subcategoryId);
    if (!success) return;
    removeSubcategoryFromCategory(categoryId, subcategoryId);
  };

  const handleCreateOrEditSubcategory = async (
    data: CreateSubcategoryInput | UpdateSubcategoryInput,
  ) => {
    if (editingSubcategory) {
      const updated = await updateSubcategory(
        editingSubcategory.categoryId,
        editingSubcategory.subcategory.id,
        data as UpdateSubcategoryInput,
      );
      if (!updated) return;
      patchSubcategory(editingSubcategory.categoryId, updated);
    } else if (creatingSubcategoryForCategoryId) {
      const created = await createSubcategoryApi({
        ...data,
        categoryId: creatingSubcategoryForCategoryId,
      } as CreateSubcategoryInput);
      if (!created) return;
      addSubcategoryToCategory(creatingSubcategoryForCategoryId, created);
    }
    setShowSubcategoryForm(false);
    setEditingSubcategory(null);
    setCreatingSubcategoryForCategoryId(null);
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
      <PageHeader
        title="Categories"
        description="Organize products into a hierarchy of root categories and subcategories."
        actions={
          <>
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
            <Button
              onClick={() => {
                setEditingSubcategory(null);
                setCreatingSubcategoryForCategoryId(null);
                setShowSubcategoryForm(true);
              }}
              className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            >
              <Plus size={14} strokeWidth={2.5} />
              Create Subcategory
            </Button>
          </>
        }
      />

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
                    onDeleteCategory={handleDeleteCategory}
                    onDeleteSubcategory={handleDeleteSubcategory}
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
        <CategoryForm
          mode={editingCategory ? "edit" : "create"}
          onSubmit={editingCategory ? handleEditCategory : handleCreateCategory}
          onClose={() => {
            setShowForm(false);
            setEditingCategory(null);
          }}
          initialData={editingCategory || initialCategoryData || undefined}
        />
      )}

      {/* Modal - Create/Edit Subcategory */}
      {showSubcategoryForm && (
        <SubcategoryForm
          mode={editingSubcategory ? "edit" : "create"}
          categories={categories}
          defaultCategoryId={
            editingSubcategory?.categoryId || creatingSubcategoryForCategoryId || undefined
          }
          defaultName={editingSubcategory?.subcategory.name || ""}
          defaultIsActive={editingSubcategory?.subcategory.isActive ?? true}
          onSubmit={handleCreateOrEditSubcategory}
          onClose={() => {
            setShowSubcategoryForm(false);
            setEditingSubcategory(null);
            setCreatingSubcategoryForCategoryId(null);
          }}
        />
      )}
    </div>
  );
}
