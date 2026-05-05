"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import type { Product, ProductType, ProductStatus, FilterOptions } from "@/lib/types/product";
import type {
  Category,
  CreateSubcategoryInput,
  CreateCategoryInput,
  Subcategory,
} from "@/lib/types/category";
import { PRODUCT_TYPE_REVERSE_MAP } from "@/lib/types/product";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/components/categories/category-form";
import { SubcategoryForm } from "@/components/categories/subcategory-form";

import { updateProduct } from "@/lib/api/products";
import { getCategories, getSubcategoriesByCategory } from "@/lib/api/categories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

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

const STATUS_OPTIONS: { value: FormStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

const STATUS_SELECTED_CLASSES: Record<FormStatus, string> = {
  active: "border-primary bg-secondary text-secondary-foreground",
  draft: "border-status-draft bg-status-draft-subtle text-status-draft",
  archived: "border-muted-foreground bg-muted text-foreground",
};

const STATUS_INDICATOR_CLASSES: Record<FormStatus, string> = {
  active: "",
  draft: "data-checked:border-status-draft data-checked:bg-status-draft",
  archived: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

const STATUS_UNSELECTED = "border-border bg-card text-muted-foreground";

interface EditProductFormProps {
  product: Product;
  filterOptions: FilterOptions;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditProductForm({
  product,
  filterOptions,
  onSaved,
  onCancel,
}: EditProductFormProps) {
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

  const [displayCategoryName, setDisplayCategoryName] = useState<string>(
    product.categoryName || "",
  );
  const [displaySubcategoryName, setDisplaySubcategoryName] = useState<string>(
    product.subcategoryName || "",
  );

  const [showCreateCategory, setShowCreateCategory] = useState(false);
  const [showCreateSubcategory, setShowCreateSubcategory] = useState(false);

  const prevProductTypeRef = useRef<string | null>(
    PRODUCT_TYPE_REVERSE_MAP[product.productType] ?? null,
  );

  const { createCategory } = useCategories();
  const { createSubcategory: createSubcategoryApi } = useSubcategories();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: product.name,
      description: product.description ?? "",
      productType: PRODUCT_TYPE_REVERSE_MAP[product.productType] ?? null,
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
      .catch((err) => {
        console.error("Failed to fetch categories:", err);
        toast.error("Failed to load categories");
      });
  }, [selectedProductType, setValue]);

  useEffect(() => {
    if (!selectedCategoryId) {
      setSubcategories([]);
      return;
    }

    setLoadingSubcategories(true);
    getSubcategoriesByCategory(Number(selectedCategoryId))
      .then((subs) => {
        setSubcategories(subs);
      })
      .catch((err) => {
        console.error("Failed to fetch subcategories:", err);
        toast.error("Failed to load subcategories");
      })
      .finally(() => {
        setLoadingSubcategories(false);
      });
  }, [selectedCategoryId]);

  const categoryOptions = useMemo(
    () =>
      categories.map((cat) => ({
        label: cat.name,
        value: String(cat.id),
      })),
    [categories],
  );

  const subcategoryOptions = useMemo(
    () =>
      subcategories.map((sub) => ({
        label: sub.name,
        value: String(sub.id),
      })),
    [subcategories],
  );

  const productTypeItems = filterOptions.productTypes.map((t) => PRODUCT_TYPE_REVERSE_MAP[t] ?? t);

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
      onSaved();
    } catch (err) {
      toast.error("Failed to update product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  const handleCreateCategory = async (data: CreateCategoryInput) => {
    try {
      await createCategory(data);
      toast.success("Category created");
      setShowCreateCategory(false);

      const mappedType = PRODUCT_TYPE_MAP[selectedProductType!];
      const allCategories = await getCategories();
      const filtered = allCategories.filter((cat) => cat.productType === mappedType);
      setCategories(filtered);
    } catch {
      toast.error("Failed to create category");
    }
  };

  const handleCreateSubcategory = async (data: CreateSubcategoryInput) => {
    try {
      await createSubcategoryApi(data);
      toast.success("Subcategory created");
      setShowCreateSubcategory(false);

      const subs = await getSubcategoriesByCategory(Number(selectedCategoryId));
      setSubcategories(subs);
    } catch {
      toast.error("Failed to create category");
    }
  };

  return (
    <>
      {/* Name */}
      <div className="mb-6">
        <div className="flex flex-col gap-1">
          <Input
            className="h-9.5 text-lg font-bold"
            aria-invalid={!!errors.name}
            {...register("name", { required: "Product name is required." })}
          />
          {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-4 border-t border-border pt-4">
        {/* Description */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <div className="sm:col-span-2">
            <Textarea className="min-h-15 text-[13.5px]" {...register("description")} />
          </div>
        </div>

        {/* Product Type */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Product type</p>
          <div className="flex flex-col gap-1 sm:col-span-2">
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
                    className="h-9.5 w-full"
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
            {errors.productType && (
              <p className="text-[11.5px] text-destructive">{errors.productType.message}</p>
            )}
          </div>
        </div>

        {/* Category */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Category</p>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <div className="flex gap-2">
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
                        className="h-9.5 w-full"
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
                className="h-9.5"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {errors.categoryId && (
              <p className="text-[11.5px] text-destructive">{errors.categoryId.message}</p>
            )}
          </div>
        </div>

        {/* Subcategory */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Subcategory</p>
          <div className="flex flex-col gap-1 sm:col-span-2">
            <div className="flex gap-2">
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
                        className="h-9.5 w-full"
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
                className="h-9.5"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {errors.subcategoryId && (
              <p className="text-[11.5px] text-destructive">{errors.subcategoryId.message}</p>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Status</p>
          <div className="sm:col-span-2">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex flex-wrap gap-2"
                >
                  {STATUS_OPTIONS.map(({ value, label }) => (
                    <div
                      key={value}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                        field.value === value ? STATUS_SELECTED_CLASSES[value] : STATUS_UNSELECTED,
                      )}
                    >
                      <RadioGroupItem
                        value={value}
                        id={`edit-status-${value}`}
                        className={cn("pointer-events-none", STATUS_INDICATOR_CLASSES[value])}
                      />
                      {label}
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="outline"
              className="h-7.75 px-4 text-[13px] font-bold text-muted-foreground"
            >
              Cancel
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Discard changes?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel? All unsaved changes will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={onCancel}>
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="h-7.75 px-4 text-[13px] font-bold"
        >
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
      </div>

      {/* Modal - Create Category */}
      {showCreateCategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-96 shadow-lg border border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Create Category</h2>
              <button
                onClick={() => setShowCreateCategory(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <CategoryForm
              onSubmit={handleCreateCategory}
              isLoading={false}
              initialData={
                {
                  productType: PRODUCT_TYPE_MAP[selectedProductType!] as ProductType,
                } as CreateCategoryInput
              }
            />
          </div>
        </div>
      )}

      {/* Modal - Create Subcategory */}
      {showCreateSubcategory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-96 shadow-lg border border-border">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Create Subcategory</h2>
              <button
                onClick={() => setShowCreateSubcategory(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SubcategoryForm
              categories={categories}
              defaultCategoryId={Number(selectedCategoryId) || undefined}
              defaultName=""
              defaultIsActive={true}
              onSubmit={handleCreateSubcategory}
              onCancel={() => setShowCreateSubcategory(false)}
              isLoading={false}
              isEditing={false}
            />
          </div>
        </div>
      )}
    </>
  );
}
