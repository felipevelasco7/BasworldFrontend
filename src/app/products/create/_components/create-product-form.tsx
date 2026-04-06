"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [productType, setProductType] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [status, setStatus] = useState<ProductStatus>("draft");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; productType?: string }>({});

  async function handleSave() {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Product name is required.";
    const mappedType = productType ? PRODUCT_TYPE_MAP[productType] : undefined;
    if (!mappedType) next.productType = "Please select a product type.";
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});

    setIsLoading(true);
    try {
      await createProduct({
        name,
        description,
        status: status.toUpperCase() as "ACTIVE" | "DRAFT" | "ARCHIVED",
        productType: mappedType,
        category: category ?? undefined,
      });
      toast.success("Product created", {
        description:
          "Complete the setup by configuring availability, pricing, and eligibility rules.",
      });
      router.push("/products");
    } catch (err) {
      toast.error("Failed to create product", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setIsLoading(false);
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
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Product name <span className="text-destructive">*</span>
          </label>
          <Input
            placeholder="e.g. Winter Tyre Set 22.5″"
            className="h-9.5 text-[13.5px]"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: undefined }));
            }}
            aria-invalid={!!errors.name}
          />
          {errors.name && <p className="text-[11.5px] text-destructive">{errors.name}</p>}
        </div>

        {/* Description */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Description
          </label>
          <Textarea
            placeholder="Briefly describe what this product is and when it applies…"
            className="min-h-15 text-[13.5px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="text-[11.5px] text-muted-foreground">
            Optional. Shown to sales staff for context.
          </p>
        </div>

        {/* Type / Category / Subcategory */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <div className="flex gap-2">
            {/* Type */}
            <div className="flex flex-1 flex-col gap-2.5">
              <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                Type <span className="text-destructive">*</span>
              </label>
              <Combobox
                items={PRODUCT_TYPES}
                value={productType}
                onValueChange={(v) => {
                  setProductType(v);
                  setErrors((p) => ({ ...p, productType: undefined }));
                }}
              >
                <ComboboxInput
                  placeholder="Select a type"
                  className="h-9.5"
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
              {errors.productType && (
                <p className="text-[11.5px] text-destructive">{errors.productType}</p>
              )}
            </div>

            {/* Category */}
            <div className="flex flex-1 flex-col gap-2.5">
              <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                Category
              </label>
              <Combobox value={category} onValueChange={setCategory}>
                <ComboboxInput placeholder="Select a category" className="h-9.5" />
                <ComboboxContent>
                  <ComboboxList />
                  <ComboboxEmpty>No options.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            </div>

            {/* Subcategory */}
            <div className="flex flex-1 flex-col gap-2.5">
              <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
                Subcategory
              </label>
              <Combobox>
                <ComboboxInput placeholder="Select a subcategory" className="h-9.5" />
                <ComboboxContent>
                  <ComboboxList />
                  <ComboboxEmpty>No options.</ComboboxEmpty>
                </ComboboxContent>
              </Combobox>
            </div>
          </div>
          <p className="text-[11.5px] text-muted-foreground">Optional. Select a category first.</p>
        </div>

        {/* Status — selectable choice pills */}
        <div className="flex flex-col gap-2 px-6 py-3">
          <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
            Status <span className="text-destructive">*</span>
          </label>
          <RadioGroup
            value={status}
            onValueChange={(val) => setStatus(val as ProductStatus)}
            className="flex gap-2"
          >
            {STATUS_OPTIONS.map(({ value, label }) => (
              <div
                key={value}
                onClick={() => setStatus(value)}
                className={cn(
                  "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                  status === value ? STATUS_SELECTED_CLASSES[value] : STATUS_UNSELECTED,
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
          onClick={handleSave}
          disabled={isLoading}
          className="h-7.25 px-4 text-[13px] font-bold"
        >
          {isLoading ? "Saving…" : "Save and continue →"}
        </Button>
      </CardFooter>
    </Card>
  );
}
