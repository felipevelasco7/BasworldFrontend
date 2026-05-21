"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateSubcategoryInput, UpdateSubcategoryInput, Category } from "@/lib/types";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";

type FormData = CreateSubcategoryInput | UpdateSubcategoryInput;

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

interface SubcategoryFormProps {
  categories: Category[];
  defaultCategoryId?: number;
  defaultName?: string;
  defaultIsActive?: boolean;
  mode?: "create" | "edit";
  onSubmit: (data: FormData) => Promise<void>;
  onClose: () => void;
}

export function SubcategoryForm({
  categories,
  defaultCategoryId,
  defaultName = "",
  defaultIsActive = true,
  mode = "create",
  onSubmit,
  onClose,
}: SubcategoryFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      name: defaultName,
      categoryId: defaultCategoryId || (categories[0]?.id ?? 0),
      isActive: defaultIsActive,
    },
  });

  const categoryRow = (
    <EntityCardRow label="Category" required error={errors.categoryId?.message}>
      <Controller
        name="categoryId"
        control={control}
        rules={{ required: "Required." }}
        render={({ field }) => (
          <Select
            value={String(field.value)}
            onValueChange={(value) => field.onChange(Number(value))}
          >
            <SelectTrigger className="h-8 text-[13px]" aria-invalid={!!errors.categoryId}>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </EntityCardRow>
  );

  const statusRow = (
    <EntityCardRow label="Status" last>
      <Controller
        name="isActive"
        control={control}
        render={({ field }) => (
          <RadioOptionGroup
            options={STATUS_OPTIONS}
            value={field.value ? "true" : "false"}
            onChange={(v) => field.onChange(v === "true")}
            idPrefix="subcategory-status"
            size="sm"
          />
        )}
      />
    </EntityCardRow>
  );

  if (mode === "edit") {
    return (
      <EntityCard
        mode="edit"
        header={
          <EntityCardNameInput
            error={errors.name?.message}
            {...register("name", {
              required: "Required.",
              minLength: { value: 2, message: "Min 2 characters." },
              maxLength: { value: 100, message: "Max 100 characters." },
            })}
          />
        }
        onSave={handleSubmit(onSubmit)}
        onCancel={onClose}
        isSaving={isSubmitting}
        asModal
      >
        {categoryRow}
        {statusRow}
      </EntityCard>
    );
  }

  return (
    <EntityCard
      mode="create"
      title="Create Subcategory"
      onSave={handleSubmit(onSubmit)}
      onCancel={onClose}
      isSaving={isSubmitting}
      asModal
    >
      {categoryRow}
      <EntityCardRow label="Name" required error={errors.name?.message}>
        <Input
          className="h-8 text-[13px]"
          placeholder="e.g. Summer Tyres"
          aria-invalid={!!errors.name}
          {...register("name", {
            required: "Required.",
            minLength: { value: 2, message: "Min 2 characters." },
            maxLength: { value: 100, message: "Max 100 characters." },
          })}
        />
      </EntityCardRow>
      {statusRow}
    </EntityCard>
  );
}
