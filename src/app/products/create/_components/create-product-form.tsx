"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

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
import type { ProductType } from "@/lib/types/product";

type ProductStatus = "active" | "draft" | "archived";

type FormValues = {
  name: string;
  description: string;
  productType: string | null;
  category: string | null;
  status: ProductStatus;
};

const PRODUCT_TYPES = ["Physical", "Documents", "Services"];

const PRODUCT_TYPE_MAP: Record<string, ProductType> = {
  Physical: "PHYSICAL",
  Documents: "DOCUMENT",
  Services: "SERVICE",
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

// Override RadioGroupItem's hardcoded data-checked:bg-primary / data-checked:border-primary
// so the indicator circle matches the pill's status color instead of always being green.
const STATUS_INDICATOR_CLASSES: Record<ProductStatus, string> = {
  active: "",
  draft: "data-checked:border-status-draft data-checked:bg-status-draft",
  archived: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

export function CreateProductForm() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      description: "",
      productType: null,
      category: null,
      status: "draft",
    },
  });

  async function onSubmit(data: FormValues) {
    const mappedType = PRODUCT_TYPE_MAP[data.productType!];
    try {
      await createProduct({
        name: data.name,
        description: data.description,
        status: data.status.toUpperCase() as "ACTIVE" | "DRAFT" | "ARCHIVED",
        productType: mappedType,
        category: data.category ?? undefined,
      });
      toast.success("Product created", {
        //description:
        //"Complete the setup by configuring availability, pricing, and eligibility rules.",
      });
      router.push("/products");
    } catch (err) {
      toast.error("Failed to create product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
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
          <label
            htmlFor="product-name"
            className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
          >
            Product name <span className="text-destructive">*</span>
          </label>
          <Input
            id="product-name"
            placeholder="e.g. Winter Tyre Set 22.5″"
            className="h-9.5 text-[13.5px]"
            aria-invalid={!!errors.name}
            {...register("name", { required: "Product name is required." })}
          />
          {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
        </div>

        {/* Description */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label
            htmlFor="product-description"
            className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
          >
            Description
          </label>
          <Textarea
            id="product-description"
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
              <label
                htmlFor="product-type"
                className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
              >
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
                      id="product-type"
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
              <label
                htmlFor="product-category"
                className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
              >
                Category
              </label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Combobox value={field.value} onValueChange={field.onChange}>
                    <ComboboxInput
                      id="product-category"
                      placeholder="Select a category"
                      className="h-9.5 w-full [&_input]:text-[13.5px]"
                    />
                    <ComboboxContent>
                      <ComboboxList />
                      <ComboboxEmpty>No options.</ComboboxEmpty>
                    </ComboboxContent>
                  </Combobox>
                )}
              />
            </div>

            {/* Subcategory */}
            <div className="flex flex-1 flex-col gap-2.5">
              <label
                htmlFor="product-subcategory"
                className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
              >
                Subcategory
              </label>
              <Combobox>
                <ComboboxInput
                  id="product-subcategory"
                  placeholder="Select a subcategory"
                  className="h-9.5 w-full [&_input]:text-[13.5px]"
                />
                <ComboboxContent>
                  <ComboboxList />
                  <ComboboxEmpty>No options.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            </div>
          </div>
        </div>

        {/* Status — selectable choice pills */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label
            htmlFor="product-status"
            className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
          >
            Status <span className="text-destructive">*</span>
          </label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <RadioGroup
                id="product-status"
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
                      id={`status-${value}`}
                      className={cn("pointer-events-none", STATUS_INDICATOR_CLASSES[value])}
                    />
                    {label}
                  </div>
                ))}
              </RadioGroup>
            )}
          />
          <p className="text-[11.5px] text-muted-foreground">
            Draft products are not visible to sales. You can activate after setup.
          </p>
        </div>
      </CardContent>

      <CardFooter className="justify-between bg-background px-6 py-4">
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
                Are you sure you want to cancel? All entered data will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep editing</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={() => router.push("/products")}>
                Discard
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="h-7.25 px-4 text-[13px] font-bold"
        >
          {isSubmitting ? "Saving…" : "Save and continue →"}
        </Button>
      </CardFooter>
    </Card>
  );
}
