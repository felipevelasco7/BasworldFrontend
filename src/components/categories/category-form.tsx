"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateCategoryInput } from "@/lib/types";
import { PRODUCT_TYPES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";

interface CategoryFormProps {
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
  isLoading?: boolean;
  initialData?: CreateCategoryInput;
}

const STATUS_OPTIONS: RadioOption<"true" | "false">[] = [
  {
    value: "true",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "false",
    label: "Inactive",
    selectedClassName: "border-muted-foreground bg-muted text-foreground",
    indicatorClassName: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
  },
];

export function CategoryForm({ onSubmit, isLoading, initialData }: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<CreateCategoryInput>({
    defaultValues: initialData || {
      name: "",
      productType: "PHYSICAL",
      isActive: true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Name Field */}
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input
          {...register("name", {
            required: "The name is required",
            minLength: { value: 2, message: "Minimum 2 characters" },
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
          placeholder="e.g.: Electronics"
          disabled={isLoading}
          aria-invalid={!!errors.name}
        />
        {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
      </div>

      {/* Product Type Field */}
      <div>
        <label className="text-sm font-medium">Product Type</label>
        <Controller
          name="productType"
          control={control}
          rules={{ required: "Product type is required" }}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger disabled={isLoading} aria-invalid={!!errors.productType}>
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRODUCT_TYPES).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.productType && (
          <p className="text-destructive text-sm">{errors.productType.message}</p>
        )}
      </div>

      {/* Status Field */}
      <div>
        <label className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground">
          Status <span className="text-destructive">*</span>
        </label>
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <RadioOptionGroup
              options={STATUS_OPTIONS}
              value={field.value ? "true" : "false"}
              onChange={(v) => field.onChange(v === "true")}
              idPrefix="category-status"
            />
          )}
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Save Category"}
      </Button>
    </form>
  );
}
