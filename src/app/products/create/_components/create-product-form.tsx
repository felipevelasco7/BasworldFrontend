"use client";

import React, { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { cn } from "@/lib/utils";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { createProduct } from "@/lib/api/products";
import { getCategories, getSubcategoriesByCategory } from "@/lib/api/categories";
import { useCategories } from "@/hooks/useCategories";
import { useSubcategories } from "@/hooks/useSubcategories";
import { CategoryForm } from "@/components/categories/category-form";
import { SubcategoryForm } from "@/components/categories/subcategory-form";
import type { ProductType, Category, Subcategory } from "@/lib/types";
import type { CreateCategoryInput, CreateSubcategoryInput } from "@/lib/types";

type ProductStatus = "active" | "draft" | "archived";

type FormValues = {
  name: string;
  description: string;
  productType: string | null;
  categoryId: string | null;
  subcategoryId: string | null;
  status: ProductStatus;
};

const PRODUCT_TYPES = ["Physical", "Documents", "Services"];

const PRODUCT_TYPE_MAP: Record<string, ProductType> = {
  Physical: "PHYSICAL",
  Documents: "DOCUMENT",
  Services: "SERVICE",
};

const getCategoryLabel = (categoryId: string | null, categories: Category[]): string => {
  if (!categoryId) return "";
  return categories.find((cat) => String(cat.id) === categoryId)?.name ?? categoryId;
};

const getSubcategoryLabel = (
  subcategoryId: string | null,
  subcategories: Subcategory[],
): string => {
  if (!subcategoryId) return "";
  return subcategories.find((sub) => String(sub.id) === subcategoryId)?.name ?? subcategoryId;
};

const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

const STATUS_SELECTED_CLASSES: Record<ProductStatus, string> = {
  active: "border-primary bg-secondary text-secondary-foreground",
  draft: "border-status-draft bg-status-draft-subtle text-status-draft",
  archived: "border-muted-foreground bg-muted text-foreground",
};

const STATUS_UNSELECTED = "border-border bg-card text-muted-foreground";

const STATUS_INDICATOR_CLASSES: Record<ProductStatus, string> = {
  active: "",
  draft: "data-checked:border-status-draft data-checked:bg-status-draft",
  archived: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

export function CreateProductForm() {
  const router = useRouter();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [subcategories, setSubcategories] = React.useState<Subcategory[]>([]);
  const [loadingSubcategories, setLoadingSubcategories] = React.useState(false);

  const [showCreateCategory, setShowCreateCategory] = React.useState(false);
  const [showCreateSubcategory, setShowCreateSubcategory] = React.useState(false);

  const [displayCategoryName, setDisplayCategoryName] = React.useState<string>("");
  const [displaySubcategoryName, setDisplaySubcategoryName] = React.useState<string>("");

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
      name: "",
      description: "",
      productType: null,
      categoryId: null,
      subcategoryId: null,
      status: "draft",
    },
  });

  const selectedProductType = watch("productType");
  const selectedCategoryId = watch("categoryId");

  useEffect(() => {
    if (!selectedProductType) {
      setCategories([]);
      setSubcategories([]);
      return;
    }

    const mappedType = PRODUCT_TYPE_MAP[selectedProductType];
    getCategories()
      .then((allCategories) => {
        const filtered = allCategories.filter((cat) => cat.productType === mappedType);
        setCategories(filtered);
        setValue("categoryId", null);
        setValue("subcategoryId", null);
        setDisplayCategoryName("");
        setDisplaySubcategoryName("");
        setSubcategories([]);
        setDisplayCategoryName("");
        setDisplaySubcategoryName("");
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
        setDisplaySubcategoryName("");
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

  const handleCreateCategory = async (data: CreateCategoryInput) => {
    try {
      await createCategory(data);
      toast.success("Category created");
      setShowCreateCategory(false);

      const mappedType = PRODUCT_TYPE_MAP[selectedProductType!];
      const allCategories = await getCategories();
      const filtered = allCategories.filter((cat) => cat.productType === mappedType);
      setCategories(filtered);
    } catch (err) {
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

      if (subs.length === 1) {
        setValue("subcategoryId", String(subs[0].id));
      }
    } catch (err) {
      toast.error("Failed to create subcategory");
    }
  };

  async function onSubmit(data: FormValues) {
    if (!data.subcategoryId) {
      toast.error("Please select a subcategory");
      return;
    }

    const mappedType = PRODUCT_TYPE_MAP[data.productType!];
    try {
      await createProduct({
        name: data.name,
        description: data.description || undefined,
        status: data.status.toUpperCase() as "ACTIVE" | "DRAFT" | "ARCHIVED",
        productType: mappedType,
        categoryId: Number(data.categoryId),
        subcategoryId: Number(data.subcategoryId),
      });
      toast.success("Product created");
      router.push("/products");
    } catch (err) {
      toast.error("Failed to create product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <>
      <Card className="min-w-0 flex-1 gap-0 py-0 shadow-(--shadow-sm)">
        <CardHeader className="gap-1 border-b border-border px-6 py-4">
          <CardTitle className="text-[14px] font-bold">Product details</CardTitle>
          <CardDescription>
            Fields marked <span className="text-destructive">*</span> are required.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col px-0 py-0">
          {/* Product name */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Product name <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="e.g. Winter Tyre Set 22.5″"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.name}
              {...register("name", { required: "Product name is required." })}
            />
            {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Description
            </label>
            <Textarea
              placeholder="Briefly describe what this product is and when it applies…"
              className="min-h-15 text-[13.5px]"
              {...register("description")}
            />
            <p className="text-[11.5px] text-muted-foreground">
              Optional. Shown to sales staff for context.
            </p>
          </div>

          {/* Type / Category / Subcategory */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              {/* Type */}
              <div className="flex flex-1 flex-col gap-2.5">
                <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                  Type <span className="text-destructive">*</span>
                </label>
                <Controller
                  name="productType"
                  control={control}
                  rules={{ required: "Please select a product type." }}
                  render={({ field }) => (
                    <Combobox
                      items={PRODUCT_TYPES}
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <ComboboxInput
                        placeholder="Select a type"
                        className="h-9.5 w-full [&_input]:text-[13.5px]"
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

              {/* Category */}
              <div className="flex flex-1 flex-col gap-2.5">
                <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                  Category <span className="text-destructive">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Controller
                      name="categoryId"
                      control={control}
                      rules={{ required: "Please select a category." }}
                      render={({ field }) => (
                        <>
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
                              // Mostrar el nombre en lugar del ID
                              value={displayCategoryName}
                              placeholder="Select a category"
                              className="h-9.5 w-full [&_input]:text-[13.5px]"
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
                          {/* Input oculto para mantener el ID en el form */}
                          <input type="hidden" value={field.value || ""} />
                        </>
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
            <div className="flex flex-col gap-2">
              <div className="flex flex-1 flex-col gap-2.5">
                <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                  Subcategory <span className="text-destructive">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Controller
                      name="subcategoryId"
                      control={control}
                      rules={{ required: "Please select a subcategory." }}
                      render={({ field }) => (
                        <>
                          <Combobox
                            items={subcategoryOptions}
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              const selected = subcategoryOptions.find(
                                (opt) => opt.value === value,
                              );
                              setDisplaySubcategoryName(selected?.label || "");
                            }}
                          >
                            <ComboboxInput
                              // Mostrar el nombre en lugar del ID
                              value={displaySubcategoryName}
                              placeholder="Select a subcategory"
                              className="h-9.5 w-full [&_input]:text-[13.5px]"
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
                          {/* Input oculto para mantener el ID en el form */}
                          <input type="hidden" value={field.value || ""} />
                        </>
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
          </div>

          {/* Status */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
              Status <span className="text-destructive">*</span>
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <RadioGroup value={field.value} onValueChange={field.onChange}>
                  <div className="flex gap-2">
                    {STATUS_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className={cn(
                          "flex items-center gap-2 rounded-full border px-3.5 py-2 transition-colors cursor-pointer",
                          field.value === option.value
                            ? STATUS_SELECTED_CLASSES[option.value]
                            : STATUS_UNSELECTED,
                        )}
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`status-${option.value}`}
                          className={STATUS_INDICATOR_CLASSES[option.value]}
                        />
                        <span className="text-[12px] font-bold">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </RadioGroup>
              )}
            />
          </div>
        </CardContent>

        <CardFooter className="gap-2 border-t border-border px-6 py-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">Cancel</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                <AlertDialogDescription>
                  You'll lose any unsaved information.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep editing</AlertDialogCancel>
                <AlertDialogAction onClick={() => router.push("/products")}>
                  Discard
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button onClick={handleSubmit(onSubmit)} disabled={isSubmitting} className="gap-1.5">
            {isSubmitting ? "Creating..." : "Create Product"}
          </Button>
        </CardFooter>
      </Card>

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
                } as any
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
