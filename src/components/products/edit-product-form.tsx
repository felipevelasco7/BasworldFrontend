"use client";

import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

import type { Product, ProductType, ProductStatus, FilterOptions } from "@/lib/types/product";
import { PRODUCT_TYPE_REVERSE_MAP } from "@/lib/types/product";
import { updateProduct } from "@/lib/api/products";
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
  category: string | null;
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
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: product.name,
      description: product.description ?? "",
      productType: PRODUCT_TYPE_REVERSE_MAP[product.productType] ?? null,
      category: product.category ?? null,
      status: (product.status.toLowerCase() as FormStatus) ?? "draft",
    },
  });

  async function onSubmit(data: FormValues) {
    const mappedType = PRODUCT_TYPE_MAP[data.productType!];
    try {
      await updateProduct(String(product.id), {
        name: data.name,
        description: data.description,
        status: data.status.toUpperCase() as ProductStatus,
        productType: mappedType,
        category: data.category ?? undefined,
      });
      toast.success("Product updated");
      onSaved();
    } catch (err) {
      toast.error("Failed to update product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  const productTypeItems = filterOptions.productTypes.map((t) => PRODUCT_TYPE_REVERSE_MAP[t] ?? t);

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

        {/* Category */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Category</p>
          <div className="sm:col-span-2">
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Combobox value={field.value} onValueChange={field.onChange}>
                  <ComboboxInput placeholder="Select a category" className="h-9.5 w-full" />
                  <ComboboxContent>
                    <ComboboxList />
                    <ComboboxEmpty>No options.</ComboboxEmpty>
                  </ComboboxContent>
                </Combobox>
              )}
            />
          </div>
        </div>

        {/* Product type */}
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
    </>
  );
}
