"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import type {
  CreateSubcategoryInput,
  UpdateSubcategoryInput,
  Category,
  Subcategory,
  CategoryStatus,
} from "@/lib/types";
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
import { Badge } from "@/components/ui/badge";
import { PRODUCT_TYPE_LABELS } from "@/lib/types/product";

type FormValues = {
  name: string;
  category: string;
  status: CategoryStatus;
};

const STATUS_OPTIONS: RadioOption<CategoryStatus>[] = [
  {
    value: "ACTIVE",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "DRAFT",
    label: "Draft",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
  {
    value: "ARCHIVED",
    label: "Archived",
    selectedClassName: "border-muted-foreground bg-muted text-foreground",
    indicatorClassName: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
  },
];

type SubcategoryFormProps =
  | {
      mode: "view" | "edit";
      subcategory: Subcategory;
      categories: Category[];
      onSave: (data: UpdateSubcategoryInput) => Promise<Subcategory | null>;
      onClose: () => void;
    }
  | {
      mode: "create";
      categories: Category[];
      defaultCategoryId?: number;
      onSave: (data: CreateSubcategoryInput) => Promise<Subcategory | null>;
      onClose: () => void;
    };

export function SubcategoryForm(props: SubcategoryFormProps) {
  const { categories } = props;

  const [isEditing, setIsEditing] = useState(props.mode === "edit");
  const [currentSubcategory, setCurrentSubcategory] = useState<Subcategory | null>(
    props.mode !== "create" ? props.subcategory : null,
  );

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues:
      props.mode !== "create"
        ? {
            name: props.subcategory.name,
            category: categories.find((c) => c.id === props.subcategory.categoryId)?.name ?? "",
            status: props.subcategory.status ?? "ACTIVE",
          }
        : {
            name: "",
            category: categories.find((c) => c.id === props.defaultCategoryId)?.name ?? "",
            status: "ACTIVE" as CategoryStatus,
          },
  });

  async function internalSubmit(data: FormValues) {
    const cat = categories.find((c) => c.name === data.category);
    const payload = {
      name: data.name,
      categoryId: cat?.id ?? 0,
      status: data.status,
    };

    if (props.mode === "create") {
      const result = await props.onSave(payload as CreateSubcategoryInput);
      if (!result) return;
      props.onClose();
    } else {
      const result = await props.onSave(payload as UpdateSubcategoryInput);
      if (!result) return;
      setCurrentSubcategory(result);
      setIsEditing(false);
    }
  }

  const categoryRow = (
    <EntityCardRow label="Category" required error={errors.category?.message}>
      <Controller
        name="category"
        control={control}
        rules={{ required: "Required." }}
        render={({ field, fieldState }) => (
          <Combobox items={categories} value={field.value} onValueChange={field.onChange}>
            <ComboboxInput
              placeholder="Select a category"
              className="h-8 w-full [&_input]:text-[13px]"
              aria-invalid={fieldState.invalid}
            />
            <ComboboxContent>
              <ComboboxList>
                {(c: Category) => (
                  <ComboboxItem key={c.id} value={c.name}>
                    {c.name}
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
        name="status"
        control={control}
        render={({ field }) => (
          <RadioOptionGroup
            options={STATUS_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            idPrefix="subcategory-status"
            size="sm"
          />
        )}
      />
    </EntityCardRow>
  );

  // View mode
  if (!isEditing && currentSubcategory) {
    const parentCategory = categories.find((c) => c.id === currentSubcategory.categoryId);
    const categoryName = parentCategory?.name ?? currentSubcategory.categoryName ?? "—";
    const productTypeLabel = parentCategory
      ? (PRODUCT_TYPE_LABELS[parentCategory.productType] ?? parentCategory.productType)
      : "—";

    return (
      <EntityCard
        mode="view"
        title={currentSubcategory.name}
        badge={
          <Badge
            variant={currentSubcategory.status === "ACTIVE" ? "secondary" : "outline"}
            className={
              currentSubcategory.status === "DRAFT"
                ? "border-none bg-status-draft-subtle text-status-draft"
                : undefined
            }
          >
            {currentSubcategory.status === "ACTIVE"
              ? "Active"
              : currentSubcategory.status === "DRAFT"
                ? "Draft"
                : "Archived"}
          </Badge>
        }
        onEdit={() => setIsEditing(true)}
        onClose={props.onClose}
        asModal
      >
        <EntityCardRow label="Category">{categoryName}</EntityCardRow>
        <EntityCardRow label="Type" last>
          {productTypeLabel}
        </EntityCardRow>
      </EntityCard>
    );
  }

  // Edit mode
  if (isEditing && currentSubcategory) {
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
        onCancel={() => {
          reset();
          setIsEditing(false);
        }}
        isSaving={isSubmitting}
        asModal
      >
        {categoryRow}
        {statusRow}
      </EntityCard>
    );
  }

  // Create mode
  return (
    <EntityCard
      mode="create"
      title="Create Subcategory"
      onSave={handleSubmit(internalSubmit)}
      onCancel={props.onClose}
      isSaving={isSubmitting}
      asModal
    >
      {categoryRow}
      <EntityCardRow label="Name" required error={errors.name?.message}>
        <Input
          className="h-8 text-[13px]"
          placeholder="e.g. Summer Tyres"
          aria-invalid={!!errors.name}
          aria-label="Name"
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
