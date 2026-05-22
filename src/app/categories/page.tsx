"use client";

import { useEffect, useState } from "react";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/app/categories/_components/category-form";
import { SubcategoryForm } from "@/app/categories/_components/subcategory-form";
import type {
  CreateCategoryInput,
  Category,
  CreateSubcategoryInput,
  UpdateSubcategoryInput,
  Subcategory,
} from "@/lib/types";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPE_LABEL_TO_ENUM } from "@/lib/types/product";
import type { ProductType } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import { Plus, SearchIcon } from "lucide-react";
import { ProductTypeTreeSection } from "@/app/categories/_components/product-type-tree-section";
import { PageHeader } from "@/components/shared/page-header";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

const PRODUCT_TYPE_OPTIONS = Object.values(PRODUCT_TYPE_LABELS);
const STATUS_OPTIONS = ["Active", "Inactive"];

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

  // Category modal state
  const [selectedCategory, setSelectedCategory] = useState<{
    category: Category;
    editMode: boolean;
  } | null>(null);
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [createCategoryInitialData, setCreateCategoryInitialData] =
    useState<CreateCategoryInput | null>(null);

  // Subcategory modal state
  const [selectedSubcategory, setSelectedSubcategory] = useState<{
    subcategory: Subcategory;
    editMode: boolean;
  } | null>(null);
  const [showCreateSubcategory, setShowCreateSubcategory] = useState(false);
  const [createSubcategoryForCategoryId, setCreateSubcategoryForCategoryId] = useState<
    number | null
  >(null);

  // Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [productTypeFilter, setProductTypeFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const isFiltering = !!searchTerm || !!productTypeFilter || !!statusFilter;

  const filteredCategories = categories
    .filter((cat) => {
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const categoryMatches = cat.name.toLowerCase().includes(searchLower);
        const subcategoryMatches = (cat.subcategories ?? []).some((sub) =>
          sub.name.toLowerCase().includes(searchLower),
        );
        if (!categoryMatches && !subcategoryMatches) return false;
      }
      if (productTypeFilter) {
        const enumValue = PRODUCT_TYPE_LABEL_TO_ENUM[productTypeFilter] ?? productTypeFilter;
        if (enumValue !== cat.productType) return false;
      }
      if (statusFilter) {
        const isActive = statusFilter === "Active";
        if (cat.isActive !== isActive) return false;
      }
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const handleDeleteCategory = async (id: number) => {
    await deleteCategory(id);
  };

  const handleDeleteSubcategory = async (categoryId: number, subcategoryId: number) => {
    const success = await deleteSubcategory(categoryId, subcategoryId);
    if (!success) return;
    removeSubcategoryFromCategory(categoryId, subcategoryId);
  };

  const productTypeGroups = Array.from(
    new Map(filteredCategories.map((cat) => [cat.productType, cat])).entries(),
  ).sort(([typeA], [typeB]) => typeA.localeCompare(typeB));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Categories"
        description="Organize products into a hierarchy of root categories and subcategories."
        actions={
          <>
            <Button
              onClick={() => {
                setCreateCategoryInitialData(null);
                setShowCreateCategory(true);
              }}
              className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            >
              <Plus size={14} strokeWidth={2.5} />
              Create Category
            </Button>
            <Button
              onClick={() => {
                setCreateSubcategoryForCategoryId(null);
                setShowCreateSubcategory(true);
              }}
              className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            >
              <Plus size={14} strokeWidth={2.5} />
              Create Subcategory
            </Button>
          </>
        }
      />

      {/* Search and filters */}
      <div className="bg-card border border-border rounded-md p-4 flex items-center gap-4">
        <InputGroup className="w-64">
          <InputGroupInput
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
        </InputGroup>

        <div className="flex gap-4">
          <Combobox
            items={PRODUCT_TYPE_OPTIONS}
            value={productTypeFilter}
            onValueChange={setProductTypeFilter}
          >
            <ComboboxInput placeholder="All types" showClear />
            <ComboboxContent>
              <ComboboxList>
                {(label: string) => (
                  <ComboboxItem key={label} value={label}>
                    {label}
                  </ComboboxItem>
                )}
              </ComboboxList>
              <ComboboxEmpty>No types.</ComboboxEmpty>
            </ComboboxContent>
          </Combobox>

          <Combobox items={STATUS_OPTIONS} value={statusFilter} onValueChange={setStatusFilter}>
            <ComboboxInput placeholder="All statuses" showClear />
            <ComboboxContent>
              <ComboboxList>
                {(label: string) => (
                  <ComboboxItem key={label} value={label}>
                    {label}
                  </ComboboxItem>
                )}
              </ComboboxList>
              <ComboboxEmpty>No statuses.</ComboboxEmpty>
            </ComboboxContent>
          </Combobox>
        </div>
      </div>

      {/* Category tree */}
      {loading ? (
        <div className="flex items-center justify-center p-8 text-muted-foreground">
          Loading categories...
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-lg border border-border bg-muted/20 p-6 text-center text-muted-foreground">
          {isFiltering ? "No categories match your filters." : "No categories yet."}
        </div>
      ) : (
        <div className="space-y-3">
          {productTypeGroups.map(([productType]) => {
            const categoriesForType = filteredCategories.filter(
              (cat) => cat.productType === productType,
            );
            return (
              <ProductTypeTreeSection
                key={productType}
                productType={productType}
                categories={categoriesForType}
                isFiltering={isFiltering}
                onViewCategory={(cat) => setSelectedCategory({ category: cat, editMode: false })}
                onEditCategory={(cat) => setSelectedCategory({ category: cat, editMode: true })}
                onDeleteCategory={handleDeleteCategory}
                onDeleteSubcategory={handleDeleteSubcategory}
                onCreateSubcategory={(categoryId) => {
                  setCreateSubcategoryForCategoryId(categoryId);
                  setShowCreateSubcategory(true);
                }}
                onEditSubcategory={(_, subcategory) =>
                  setSelectedSubcategory({ subcategory, editMode: true })
                }
                onViewSubcategory={(_, subcategory) =>
                  setSelectedSubcategory({ subcategory, editMode: false })
                }
                onCreateCategory={(pt) => {
                  setCreateCategoryInitialData({
                    name: "",
                    productType: pt as ProductType,
                    isActive: true,
                  });
                  setShowCreateCategory(true);
                }}
              />
            );
          })}
        </div>
      )}

      {/* Modal - View/Edit Category */}
      {selectedCategory && (
        <CategoryForm
          mode={selectedCategory.editMode ? "edit" : "view"}
          category={selectedCategory.category}
          onSave={(data) => updateCategory(selectedCategory.category.id, data)}
          onClose={() => setSelectedCategory(null)}
        />
      )}

      {/* Modal - Create Category */}
      {showCreateCategory && (
        <CategoryForm
          mode="create"
          initialData={createCategoryInitialData ?? undefined}
          onSave={createCategory}
          onClose={() => {
            setShowCreateCategory(false);
            setCreateCategoryInitialData(null);
          }}
        />
      )}

      {/* Modal - View/Edit Subcategory */}
      {selectedSubcategory && (
        <SubcategoryForm
          mode={selectedSubcategory.editMode ? "edit" : "view"}
          subcategory={selectedSubcategory.subcategory}
          categories={categories}
          onSave={async (data) => {
            const updated = await updateSubcategory(
              selectedSubcategory.subcategory.categoryId,
              selectedSubcategory.subcategory.id,
              data as UpdateSubcategoryInput,
            );
            if (updated) patchSubcategory(selectedSubcategory.subcategory.categoryId, updated);
            return updated;
          }}
          onClose={() => setSelectedSubcategory(null)}
        />
      )}

      {/* Modal - Create Subcategory */}
      {showCreateSubcategory && (
        <SubcategoryForm
          mode="create"
          categories={categories}
          defaultCategoryId={createSubcategoryForCategoryId ?? undefined}
          onSave={async (data) => {
            const created = await createSubcategoryApi(data as CreateSubcategoryInput);
            if (created) addSubcategoryToCategory(data.categoryId, created);
            return created;
          }}
          onClose={() => {
            setShowCreateSubcategory(false);
            setCreateSubcategoryForCategoryId(null);
          }}
        />
      )}
    </div>
  );
}
