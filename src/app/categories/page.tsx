"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  getCategories,
  createCategory as apiCreateCategory,
  updateCategory as apiUpdateCategory,
  deleteCategory as apiDeleteCategory,
  createSubcategory as apiCreateSubcategory,
  updateSubcategory as apiUpdateSubcategory,
  deleteSubcategory as apiDeleteSubcategory,
} from "@/lib/api/categories";
import { CategoryForm } from "@/app/categories/_components/category-form";
import { SubcategoryForm } from "@/app/categories/_components/subcategory-form";
import type { CreateCategoryInput, Category, Subcategory } from "@/lib/types";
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
import { useWebSocketContext, WebSocketMessage } from "@/context/websocket-context";

const PRODUCT_TYPE_OPTIONS = Object.values(PRODUCT_TYPE_LABELS);
const STATUS_OPTIONS = ["Active", "Draft", "Archived"];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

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
    void loadCategories();
  }, []);

  const handleCategoryWebSocketUpdate = useCallback((message: WebSocketMessage) => {
    const { eventType, entityType, data } = message;
    if (entityType === "SUBCATEGORY") {
      if (eventType === "DELETE") {
        const id = data as number;
        setCategories((prev) =>
          prev.map((c) => ({
            ...c,
            subcategories: (c.subcategories ?? []).filter((s) => s.id !== id),
          })),
        );
      } else if (eventType === "CREATE") {
        const sub = data as Subcategory;
        setCategories((prev) =>
          prev.map((c) => {
            if (c.id !== sub.categoryId) return c;
            if ((c.subcategories ?? []).some((s) => s.id === sub.id)) return c;
            return { ...c, subcategories: [...(c.subcategories ?? []), sub] };
          }),
        );
      } else if (eventType === "UPDATE") {
        const sub = data as Subcategory;
        setCategories((prev) =>
          prev.map((c) =>
            c.id !== sub.categoryId
              ? c
              : {
                  ...c,
                  subcategories: (c.subcategories ?? []).map((s) => (s.id === sub.id ? sub : s)),
                },
          ),
        );
      }
    } else if (entityType === "CATEGORY") {
      if (eventType === "DELETE") {
        const id = data as number;
        setCategories((prev) => prev.filter((c) => c.id !== id));
      } else if (eventType === "CREATE") {
        const cat = data as Category;
        setCategories((prev) => (prev.some((c) => c.id === cat.id) ? prev : [...prev, cat]));
      } else if (eventType === "UPDATE") {
        const cat = data as Category;
        setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      }
    }
  }, []);

  useWebSocketContext(["CATEGORY", "SUBCATEGORY"], handleCategoryWebSocketUpdate, true);

  async function loadCategories() {
    try {
      setLoading(true);
      const data = await getCategories();
      setCategories(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateCategory(input: CreateCategoryInput): Promise<Category | null> {
    try {
      const created = await apiCreateCategory(input);
      setCategories((prev) => [...prev, created]);
      toast.success("Category created");
      return created;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create category");
      return null;
    }
  }

  async function handleUpdateCategory(
    id: number,
    input: CreateCategoryInput,
  ): Promise<Category | null> {
    try {
      const updated = await apiUpdateCategory(id, input);
      setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
      toast.success("Category updated");
      return updated;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update category");
      return null;
    }
  }

  async function handleDeleteCategory(id: number) {
    try {
      await apiDeleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete category");
    }
  }

  async function handleDeleteSubcategory(categoryId: number, subcategoryId: number) {
    try {
      await apiDeleteSubcategory(categoryId, subcategoryId);
      setCategories((prev) =>
        prev.map((c) =>
          c.id === categoryId
            ? { ...c, subcategories: (c.subcategories ?? []).filter((s) => s.id !== subcategoryId) }
            : c,
        ),
      );
      toast.success("Subcategory deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete subcategory");
    }
  }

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
        const enumValue =
          statusFilter === "Active" ? "ACTIVE" : statusFilter === "Draft" ? "DRAFT" : "ARCHIVED";
        if (cat.status !== enumValue) return false;
      }
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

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
                    status: "ACTIVE",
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
          onSave={(data) => handleUpdateCategory(selectedCategory.category.id, data)}
          onClose={() => setSelectedCategory(null)}
        />
      )}

      {/* Modal - Create Category */}
      {showCreateCategory && (
        <CategoryForm
          mode="create"
          initialData={createCategoryInitialData ?? undefined}
          onSave={handleCreateCategory}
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
            try {
              const updated = await apiUpdateSubcategory(
                selectedSubcategory.subcategory.categoryId,
                selectedSubcategory.subcategory.id,
                data,
              );
              setCategories((prev) =>
                prev.map((c) =>
                  c.id === selectedSubcategory.subcategory.categoryId
                    ? {
                        ...c,
                        subcategories: (c.subcategories ?? []).map((s) =>
                          s.id === updated.id ? updated : s,
                        ),
                      }
                    : c,
                ),
              );
              toast.success("Subcategory updated");
              return updated;
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to update subcategory");
              return null;
            }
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
            try {
              const created = await apiCreateSubcategory(data.categoryId, data);
              setCategories((prev) =>
                prev.map((c) =>
                  c.id === data.categoryId
                    ? { ...c, subcategories: [...(c.subcategories ?? []), created] }
                    : c,
                ),
              );
              toast.success("Subcategory created");
              return created;
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to create subcategory");
              return null;
            }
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
