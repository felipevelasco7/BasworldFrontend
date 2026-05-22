"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import type { Product, ProductType, ProductStatus, FilterOptions } from "@/lib/types/product";
import type {
  Category,
  Subcategory,
  CreateCategoryInput,
  CreateSubcategoryInput,
} from "@/lib/types/category";
import { PRODUCT_TYPE_LABELS, PRODUCT_STATUS_LABELS } from "@/lib/types/product";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/app/categories/_components/category-form";
import { SubcategoryForm } from "@/app/categories/_components/subcategory-form";
import { updateProduct } from "@/lib/api/products";
import { getCategories, getSubcategoriesByCategory } from "@/lib/api/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

type FormStatus = "active" | "draft" | "archived";

type FormValues = {
  name: string;
  description: string;
  productType: string | null;
  categoryId: string | null;
  subcategoryId: string | null;
  status: FormStatus;
};

const PRODUCT_TYPE_MAP: Record<string, ProductType> = {
  Physical: "PHYSICAL",
  Documents: "DOCUMENT",
  Services: "SERVICE",
};

const STATUS_OPTIONS: RadioOption<FormStatus>[] = [
  {
    value: "active",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "draft",
    label: "Draft",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
  {
    value: "archived",
    label: "Archived",
    selectedClassName: "border-muted-foreground bg-muted text-foreground",
    indicatorClassName: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
  },
];

const STATUS_BADGE_VARIANT: Record<
  ProductStatus,
  "default" | "secondary" | "destructive" | "outline" | undefined
> = {
  ACTIVE: "secondary",
  DRAFT: "outline",
  ARCHIVED: "outline",
};

const STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
  ACTIVE: "",
  DRAFT: "border-none bg-status-draft-subtle text-status-draft",
  ARCHIVED: "",
};

function formatDate(date: string | number) {
  if (!date) return "—";
  try {
    const dateObj = new Date(date);
    if (Number.isNaN(dateObj.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(dateObj);
  } catch {
    return "Invalid date";
  }
}

interface ProductCardProps {
  product: Product;
  filterOptions: FilterOptions;
  initialEditing?: boolean;
  onEditingChange?: (isEditing: boolean) => void;
  onUpdated?: () => void;
  onClose?: () => void;
}

export function ProductCard({
  product,
  filterOptions,
  initialEditing = false,
  onEditingChange,
  onUpdated,
  onClose,
}: ProductCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [showCreateSubcategory, setShowCreateSubcategory] = useState(false);

  const [categories, setCategories] = useState<Category[]>(
    product.categoryId && product.categoryName
      ? [
          {
            id: product.categoryId,
            name: product.categoryName,
            productType: product.productType,
            isActive: true,
          },
        ]
      : [],
  );
  const [subcategories, setSubcategories] = useState<Subcategory[]>(
    product.subcategoryId && product.subcategoryName
      ? [
          {
            id: product.subcategoryId,
            name: product.subcategoryName,
            categoryId: product.categoryId ?? 0,
            isActive: true,
          },
        ]
      : [],
  );
  const [loadingSubcategories, setLoadingSubcategories] = useState(false);
  const [displayCategoryName, setDisplayCategoryName] = useState(product.categoryName || "");
  const [displaySubcategoryName, setDisplaySubcategoryName] = useState(
    product.subcategoryName || "",
  );

  const prevProductTypeRef = useRef<string | null>(
    PRODUCT_TYPE_LABELS[product.productType] ?? null,
  );

  const { createCategory } = useCategories();
  const { createSubcategory: createSubcategoryApi } = useSubcategories();

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: product.name,
      description: product.description ?? "",
      productType: PRODUCT_TYPE_LABELS[product.productType] ?? null,
      categoryId: String(product.categoryId) || null,
      subcategoryId: String(product.subcategoryId) || null,
      status: (product.status.toLowerCase() as FormStatus) ?? "draft",
    },
  });

  // eslint-disable-next-line react-hooks/incompatible-library
  const selectedProductType = watch("productType");
  const selectedCategoryId = watch("categoryId");

  useEffect(() => {
    if (!selectedProductType) {
      setCategories([]);
      setSubcategories([]);
      prevProductTypeRef.current = null;
      return;
    }

    const mappedType = PRODUCT_TYPE_MAP[selectedProductType];
    const typeChanged = prevProductTypeRef.current !== selectedProductType;
    prevProductTypeRef.current = selectedProductType;

    getCategories()
      .then((allCategories) => {
        const filtered = allCategories.filter((cat) => cat.productType === mappedType);
        setCategories(filtered);
        if (typeChanged) {
          setValue("categoryId", null);
          setValue("subcategoryId", null);
          setDisplayCategoryName("");
          setDisplaySubcategoryName("");
        }
      })
      .catch(() => toast.error("Failed to load categories"));
  }, [selectedProductType, setValue]);

  useEffect(() => {
    if (!selectedCategoryId) {
      setSubcategories([]);
      return;
    }

    setLoadingSubcategories(true);
    getSubcategoriesByCategory(Number(selectedCategoryId))
      .then((subs) => setSubcategories(subs))
      .catch(() => toast.error("Failed to load subcategories"))
      .finally(() => setLoadingSubcategories(false));
  }, [selectedCategoryId]);

  const categoryOptions = useMemo(
    () => categories.map((cat) => ({ label: cat.name, value: String(cat.id) })),
    [categories],
  );

  const subcategoryOptions = useMemo(
    () => subcategories.map((sub) => ({ label: sub.name, value: String(sub.id) })),
    [subcategories],
  );

  const productTypeItems = filterOptions.productTypes.map((t) => PRODUCT_TYPE_LABELS[t] ?? t);

  async function onSubmit(data: FormValues) {
    if (!data.subcategoryId) {
      toast.error("Please select a subcategory");
      return;
    }

    const mappedType = PRODUCT_TYPE_MAP[data.productType!];
    try {
      await updateProduct(String(product.id), {
        name: data.name,
        description: data.description,
        status: data.status.toUpperCase() as ProductStatus,
        productType: mappedType,
        categoryId: Number(data.categoryId),
        subcategoryId: Number(data.subcategoryId),
      });
      toast.success("Product updated");
      setEditing(false);
      onUpdated?.();
    } catch (err) {
      toast.error("Failed to update product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  const handleCreateCategory = async (data: CreateCategoryInput) => {
    try {
      const result = await createCategory(data);
      toast.success("Category created");
      setShowCreateCategory(false);
      const mappedType = PRODUCT_TYPE_MAP[selectedProductType!];
      const allCategories = await getCategories();
      setCategories(allCategories.filter((cat) => cat.productType === mappedType));
      return result ?? null;
    } catch {
      toast.error("Failed to create category");
      return null;
    }
  };

  const handleCreateSubcategory = async (data: CreateSubcategoryInput) => {
    try {
      const result = await createSubcategoryApi(data);
      toast.success("Subcategory created");
      setShowCreateSubcategory(false);
      const subs = await getSubcategoriesByCategory(Number(selectedCategoryId));
      setSubcategories(subs);
      return result ?? null;
    } catch {
      toast.error("Failed to create subcategory");
      return null;
    }
  };

  if (isEditing) {
    return (
      <>
        <EntityCard
          mode="edit"
          header={
            <EntityCardNameInput
              error={errors.name?.message}
              {...register("name", { required: "Product name is required." })}
            />
          }
          onSave={handleSubmit(onSubmit)}
          onCancel={() => {
            reset();
            setEditing(false);
          }}
          isSaving={isSubmitting}
        >
          <EntityCardRow label="Description" align="start">
            <Textarea className="min-h-15 w-64 text-[13.5px]" {...register("description")} />
          </EntityCardRow>

          <EntityCardRow label="Product type" error={errors.productType?.message}>
            <Controller
              name="productType"
              control={control}
              rules={{ required: "Please select a product type." }}
              render={({ field }) => (
                <Combobox
                  items={productTypeItems}
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <ComboboxInput
                    placeholder="Select a type"
                    className="h-8 w-64 text-[13px]"
                    aria-invalid={!!errors.productType}
                  />
                  <ComboboxContent>
                    <ComboboxList>
                      {(label: string) => (
                        <ComboboxItem key={label} value={label}>
                          {label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                    <ComboboxEmpty>No results.</ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
          </EntityCardRow>

          <EntityCardRow label="Category" error={errors.categoryId?.message}>
            <div className="flex w-64 gap-2">
              <div className="flex-1">
                <Controller
                  name="categoryId"
                  control={control}
                  rules={{ required: "Please select a category." }}
                  render={({ field }) => (
                    <Combobox
                      items={categoryOptions}
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        const selected = categoryOptions.find((opt) => opt.value === value);
                        setDisplayCategoryName(selected?.label || "");
                      }}
                    >
                      <ComboboxInput
                        value={displayCategoryName}
                        placeholder="Select a category"
                        className="h-8 w-full text-[13px]"
                        aria-invalid={!!errors.categoryId}
                        disabled={!selectedProductType}
                        readOnly
                      />
                      <ComboboxContent>
                        <ComboboxList>
                          {(item) => (
                            <ComboboxItem key={item.value} value={item.value}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                        <ComboboxEmpty>
                          {!selectedProductType
                            ? "Select a type first"
                            : "No categories for this type"}
                        </ComboboxEmpty>
                      </ComboboxContent>
                    </Combobox>
                  )}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowCreateCategory(true)}
                disabled={!selectedProductType}
                className="h-8"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </EntityCardRow>

          <EntityCardRow label="Subcategory" error={errors.subcategoryId?.message}>
            <div className="flex w-64 gap-2">
              <div className="flex-1">
                <Controller
                  name="subcategoryId"
                  control={control}
                  rules={{ required: "Please select a subcategory." }}
                  render={({ field }) => (
                    <Combobox
                      items={subcategoryOptions}
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        const selected = subcategoryOptions.find((opt) => opt.value === value);
                        setDisplaySubcategoryName(selected?.label || "");
                      }}
                    >
                      <ComboboxInput
                        value={displaySubcategoryName}
                        placeholder="Select a subcategory"
                        className="h-8 w-full text-[13px]"
                        aria-invalid={!!errors.subcategoryId}
                        disabled={!selectedCategoryId || loadingSubcategories}
                        readOnly
                      />
                      <ComboboxContent>
                        <ComboboxList>
                          {(item) => (
                            <ComboboxItem key={item.value} value={item.value}>
                              {item.label}
                            </ComboboxItem>
                          )}
                        </ComboboxList>
                        <ComboboxEmpty>
                          {loadingSubcategories
                            ? "Loading..."
                            : !selectedCategoryId
                              ? "Select a category first"
                              : "No subcategories for this category"}
                        </ComboboxEmpty>
                      </ComboboxContent>
                    </Combobox>
                  )}
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setShowCreateSubcategory(true)}
                disabled={!selectedCategoryId}
                className="h-8"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </EntityCardRow>

          <EntityCardRow label="Status" last>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <RadioOptionGroup
                  options={STATUS_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  idPrefix="edit-product-status"
                  size="sm"
                />
              )}
            />
          </EntityCardRow>
        </EntityCard>

        {showCreateCategory && (
          <CategoryForm
            mode="create"
            initialData={
              {
                productType: PRODUCT_TYPE_MAP[selectedProductType!] as ProductType,
              } as CreateCategoryInput
            }
            onSave={handleCreateCategory}
            onClose={() => setShowCreateCategory(false)}
          />
        )}

        {showCreateSubcategory && (
          <SubcategoryForm
            mode="create"
            categories={categories}
            defaultCategoryId={Number(selectedCategoryId) || undefined}
            onSave={handleCreateSubcategory}
            onClose={() => setShowCreateSubcategory(false)}
          />
        )}
      </>
    );
  }

  return (
    <EntityCard
      mode="view"
      title={product.name}
      badge={
        <Badge
          variant={STATUS_BADGE_VARIANT[product.status]}
          className={STATUS_BADGE_CLASSES[product.status]}
        >
          {PRODUCT_STATUS_LABELS[product.status]}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <EntityCardRow label="Description">{product.description || "—"}</EntityCardRow>
      <EntityCardRow label="Category">{product.categoryName ?? "—"}</EntityCardRow>
      <EntityCardRow label="Subcategory">{product.subcategoryName ?? "—"}</EntityCardRow>
      <EntityCardRow label="Product type">
        {PRODUCT_TYPE_LABELS[product.productType] ?? product.productType ?? "—"}
      </EntityCardRow>
      <EntityCardRow label="Created at">{formatDate(product.createdAt)}</EntityCardRow>
      <EntityCardRow label="Updated at" last>
        {formatDate(product.updatedAt)}
      </EntityCardRow>
    </EntityCard>
  );
}
