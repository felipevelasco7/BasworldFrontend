"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateCategoryInput } from "@/lib/types";
import { PRODUCT_TYPES } from "@/lib/types";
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

interface CategoryFormProps {
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
  onClose: () => void;
  initialData?: CreateCategoryInput;
  mode?: "create" | "edit";
}

export function CategoryForm({
  onSubmit,
  onClose,
  initialData,
  mode = "create",
}: CategoryFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CreateCategoryInput>({
    defaultValues: initialData || { name: "", productType: "PHYSICAL", isActive: true },
  });

  const typeRow = (
    <EntityCardRow label="Type" required error={errors.productType?.message}>
      <Controller
        name="productType"
        control={control}
        rules={{ required: "Required." }}
        render={({ field }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger className="h-8 text-[13px]" aria-invalid={!!errors.productType}>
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
            idPrefix="category-status"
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
        {typeRow}
        {statusRow}
      </EntityCard>
    );
  }

  return (
    <EntityCard
      mode="create"
      title="Create Category"
      onSave={handleSubmit(onSubmit)}
      onCancel={onClose}
      isSaving={isSubmitting}
      asModal
    >
      <EntityCardRow label="Name" required error={errors.name?.message}>
        <Input
          className="h-8 text-[13px]"
          placeholder="e.g. Electronics"
          aria-invalid={!!errors.name}
          {...register("name", {
            required: "Required.",
            minLength: { value: 2, message: "Min 2 characters." },
            maxLength: { value: 100, message: "Max 100 characters." },
          })}
        />
      </EntityCardRow>
      {typeRow}
      {statusRow}
    </EntityCard>
  );
}
