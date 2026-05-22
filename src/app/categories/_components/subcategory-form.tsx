"use client";

import { useForm, Controller } from "react-hook-form";
import type { CreateSubcategoryInput, UpdateSubcategoryInput, Category } from "@/lib/types";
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
          <Combobox
            items={categories}
            value={categories.find((c) => c.id === field.value)?.name ?? ""}
            onValueChange={(name) => {
              const cat = categories.find((c) => c.name === name);
              if (cat) field.onChange(cat.id);
            }}
          >
            <ComboboxInput
              placeholder="Select a category"
              className="h-8 w-full [&_input]:text-[13px]"
              aria-invalid={!!errors.categoryId}
            />
            <ComboboxContent>
              <ComboboxList>
                {(category: { id: number; name: string }) => (
                  <ComboboxItem key={category.id} value={category.name}>
                    {category.name}
                  </ComboboxItem>
                )}
              </ComboboxList>
              <ComboboxEmpty>No categories.</ComboboxEmpty>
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
