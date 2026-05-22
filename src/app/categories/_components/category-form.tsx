"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateCategoryInput, ProductType } from "@/lib/types";
import { PRODUCT_TYPES } from "@/lib/types";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";

type FormValues = {
  name: string;
  productType: string;
  isActive: boolean;
};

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

const PRODUCT_TYPE_LABELS = Object.values(PRODUCT_TYPES) as string[];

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
  } = useForm<FormValues>({
    defaultValues: initialData
      ? {
          name: initialData.name,
          productType: PRODUCT_TYPES[initialData.productType as keyof typeof PRODUCT_TYPES] ?? "",
          isActive: initialData.isActive,
        }
      : { name: "", productType: "", isActive: true },
  });

  async function internalSubmit(data: FormValues) {
    const entry = Object.entries(PRODUCT_TYPES).find(([, label]) => label === data.productType);
    const productType = (entry?.[0] ?? "PHYSICAL") as ProductType;
    await onSubmit({ name: data.name, productType, isActive: data.isActive });
  }

  const typeRow = (
    <EntityCardRow label="Type" required error={errors.productType?.message}>
      <Controller
        name="productType"
        control={control}
        rules={{ required: "Required." }}
        render={({ field, fieldState }) => (
          <Combobox items={PRODUCT_TYPE_LABELS} value={field.value} onValueChange={field.onChange}>
            <ComboboxInput
              placeholder="Select a type"
              className="h-8 w-full [&_input]:text-[13px]"
              aria-invalid={fieldState.invalid}
            />
            <ComboboxContent>
              <ComboboxList>
                {(label: string) => (
                  <ComboboxItem key={label} value={label}>
                    {label}
                  </ComboboxItem>
                )}
              </ComboboxList>
              <ComboboxEmpty>No types.</ComboboxEmpty>
            </ComboboxContent>
          </Combobox>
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
        onSave={handleSubmit(internalSubmit)}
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
      onSave={handleSubmit(internalSubmit)}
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
