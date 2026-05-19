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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

type FormStatus = "active" | "inactive";

interface CategoryFormProps {
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
  isLoading?: boolean;
  initialData?: CreateCategoryInput;
}

const STATUS_OPTIONS: { value: FormStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const STATUS_SELECTED_CLASSES: Record<FormStatus, string> = {
  active: "border-primary bg-secondary text-secondary-foreground",
  inactive: "border-muted-foreground bg-muted text-foreground",
};

const STATUS_INDICATOR_CLASSES: Record<FormStatus, string> = {
  active: "",
  inactive: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

const STATUS_UNSELECTED = "border-border bg-card text-muted-foreground";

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
            <RadioGroup
              value={field.value ? "true" : "false"}
              onValueChange={(value) => field.onChange(value === "true")}
              className="flex flex-wrap gap-2"
              aria-invalid={!!errors.isActive}
            >
              {STATUS_OPTIONS.map(({ value, label }) => {
                const radioValue = value === "active" ? "true" : "false";

                return (
                  <label
                    key={value}
                    htmlFor={`category-status-${value}`}
                    className={cn(
                      "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                      field.value === (value === "active")
                        ? STATUS_SELECTED_CLASSES[value]
                        : STATUS_UNSELECTED,
                    )}
                  >
                    <RadioGroupItem
                      value={radioValue}
                      id={`category-status-${value}`}
                      className={cn("pointer-events-none", STATUS_INDICATOR_CLASSES[value])}
                    />
                    {label}
                  </label>
                );
              })}
            </RadioGroup>
          )}
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Save Category"}
      </Button>
    </form>
  );
}
