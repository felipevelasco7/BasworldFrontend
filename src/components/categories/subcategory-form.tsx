"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateSubcategoryInput } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

type FormStatus = "active" | "inactive";

interface SubcategoryFormProps {
  categoryId: number;
  onSubmit: (data: CreateSubcategoryInput) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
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

export function SubcategoryForm({ categoryId, onSubmit, isLoading, onCancel }: SubcategoryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
  } = useForm<CreateSubcategoryInput>({
    defaultValues: {
      name: "",
      categoryId,
      isActive: true,
    },
  });

  const handleFormSubmit = async (data: CreateSubcategoryInput) => {
    await onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {/* Name Field */}
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input
          {...register("name", {
            required: "The name is required",
            minLength: { value: 2, message: "Minimum 2 characters" },
            maxLength: { value: 100, message: "Maximum 100 characters" },
          })}
          placeholder="e.g.: Summer Tyres"
          disabled={isLoading}
        />
        {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
      </div>

      {/* Status Field */}
      <div className="flex flex-col gap-2 px-6 py-3">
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
            >
              {STATUS_OPTIONS.map(({ value, label }) => {
                const radioValue = value === "active" ? "true" : "false";

                return (
                  <label
                    key={value}
                    htmlFor={`subcategory-status-${value}`}
                    className={cn(
                      "flex h-[33.5px] cursor-pointer select-none items-center gap-2 rounded-md border px-3 text-[13px] font-medium transition-colors",
                      field.value === (value === "active")
                        ? STATUS_SELECTED_CLASSES[value]
                        : STATUS_UNSELECTED,
                    )}
                  >
                    <RadioGroupItem
                      value={radioValue}
                      id={`subcategory-status-${value}`}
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

      <div className="flex gap-2">

        <Button type="submit" disabled={isLoading} className="flex-2">
          {isLoading ? "Saving..." : "Add Subcategory"}
        </Button>
        <Button 
          type="button" 
          variant= "destructive"
          disabled={isLoading}
          onClick={onCancel}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}