"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import type { CreateCategoryInput, ProductType, Category, CategoryStatus } from "@/lib/types";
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
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPE_LABEL_TO_ENUM } from "@/lib/types/product";
import { Badge } from "@/components/ui/badge";

type FormValues = {
  name: string;
  productType: string;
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

const PRODUCT_TYPE_LABEL_LIST = Object.values(PRODUCT_TYPE_LABELS);

type CategoryFormProps =
  | {
      mode: "view" | "edit";
      category: Category;
      onSave: (data: CreateCategoryInput) => Promise<Category | null>;
      onClose: () => void;
    }
  | {
      mode: "create";
      initialData?: CreateCategoryInput;
      onSave: (data: CreateCategoryInput) => Promise<Category | null>;
      onClose: () => void;
    };

export function CategoryForm(props: CategoryFormProps) {
  const [isEditing, setIsEditing] = useState(props.mode === "edit");
  const [currentCategory, setCurrentCategory] = useState<Category | null>(
    props.mode !== "create" ? props.category : null,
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
            name: props.category.name,
            productType: PRODUCT_TYPE_LABELS[props.category.productType] ?? "",
            status: props.category.status ?? "ACTIVE",
          }
        : {
            name: props.initialData?.name ?? "",
            productType: props.initialData?.productType
              ? (PRODUCT_TYPE_LABELS[props.initialData.productType] ?? "")
              : "",
            status: props.initialData?.status ?? "ACTIVE",
          },
  });

  async function internalSubmit(data: FormValues) {
    const productType = (PRODUCT_TYPE_LABEL_TO_ENUM[data.productType] ?? "PHYSICAL") as ProductType;

    const result = await props.onSave({
      name: data.name,
      productType,
      status: data.status,
    });
    if (!result) return;

    if (props.mode === "create") {
      props.onClose();
    } else {
      setCurrentCategory(result);
      setIsEditing(false);
    }
  }

  const typeRow = (
    <EntityCardRow label="Type" required error={errors.productType?.message}>
      <Controller
        name="productType"
        control={control}
        rules={{ required: "Required." }}
        render={({ field, fieldState }) => (
          <Combobox
            items={PRODUCT_TYPE_LABEL_LIST}
            value={field.value}
            onValueChange={field.onChange}
          >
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
        name="status"
        control={control}
        render={({ field }) => (
          <RadioOptionGroup
            options={STATUS_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            idPrefix="category-status"
            size="sm"
          />
        )}
      />
    </EntityCardRow>
  );

  // View mode
  if (!isEditing && currentCategory) {
    const typeLabel =
      PRODUCT_TYPE_LABELS[currentCategory.productType] ?? currentCategory.productType;
    return (
      <EntityCard
        mode="view"
        title={currentCategory.name}
        badge={
          <Badge
            variant={currentCategory.status === "ACTIVE" ? "secondary" : "outline"}
            className={
              currentCategory.status === "DRAFT"
                ? "border-none bg-status-draft-subtle text-status-draft"
                : undefined
            }
          >
            {currentCategory.status === "ACTIVE"
              ? "Active"
              : currentCategory.status === "DRAFT"
                ? "Draft"
                : "Archived"}
          </Badge>
        }
        onEdit={() => setIsEditing(true)}
        onClose={props.onClose}
        asModal
      >
        <EntityCardRow label="Type" last>
          {typeLabel}
        </EntityCardRow>
      </EntityCard>
    );
  }

  // Edit mode
  if (isEditing && currentCategory) {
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
        {typeRow}
        {statusRow}
      </EntityCard>
    );
  }

  // Create mode
  return (
    <EntityCard
      mode="create"
      title="Create Category"
      onSave={handleSubmit(internalSubmit)}
      onCancel={props.onClose}
      isSaving={isSubmitting}
      asModal
    >
      <EntityCardRow label="Name" required error={errors.name?.message}>
        <Input
          className="h-8 text-[13px]"
          placeholder="e.g. Electronics"
          aria-label="Name"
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
