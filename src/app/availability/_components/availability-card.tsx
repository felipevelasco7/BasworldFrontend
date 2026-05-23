"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

import type { ProductAvailability, OfferingMode } from "@/lib/types/product";
import { PRODUCT_STATUS_LABELS, OFFERING_MODE_LABELS } from "@/lib/types/product";
import { updateProductAvailability } from "@/lib/api/products";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";

type FormValues = {
  stockQuantity: string;
  cost: string;
  price: string;
  available: boolean;
  offeringMode: OfferingMode;
};

const AVAILABLE_OPTIONS: RadioOption<"true" | "false">[] = [
  {
    value: "true",
    label: "Available",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "false",
    label: "Unavailable",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

const OFFERING_MODE_OPTIONS: RadioOption<OfferingMode>[] = [
  {
    value: "MANDATORY",
    label: "Mandatory",
    selectedClassName: "border-destructive bg-destructive/10 text-destructive",
    indicatorClassName: "data-checked:border-destructive data-checked:bg-destructive",
  },
  {
    value: "OPT_IN",
    label: "Opt-in",
    selectedClassName: "border-badge-opt-in-bg bg-badge-opt-in-bg text-badge-opt-in-fg",
    indicatorClassName: "data-checked:border-badge-opt-in-fg data-checked:bg-badge-opt-in-fg",
  },
  {
    value: "OPT_OUT",
    label: "Opt-out",
    selectedClassName: "border-badge-opt-out-bg bg-badge-opt-out-bg text-badge-opt-out-fg",
    indicatorClassName: "data-checked:border-badge-opt-out-fg data-checked:bg-badge-opt-out-fg",
  },
];

interface AvailabilityCardProps {
  availability: ProductAvailability;
  initialEditing?: boolean;
  onEditingChange?: (isEditing: boolean) => void;
  onUpdated?: () => void;
  onClose?: () => void;
}

export function AvailabilityCard({
  availability,
  initialEditing = false,
  onEditingChange,
  onUpdated,
  onClose,
}: AvailabilityCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      stockQuantity: String(availability.stockQuantity),
      cost: availability.cost !== undefined ? String(availability.cost) : "",
      price: availability.price !== undefined ? String(availability.price) : "",
      available: availability.available,
      offeringMode: availability.offeringMode ?? "MANDATORY",
    },
  });

  async function onSubmit(data: FormValues) {
    try {
      await updateProductAvailability(
        String(availability.productId),
        String(availability.depotId),
        {
          stockQuantity: Number(data.stockQuantity),
          cost: Number(data.cost),
          price: Number(data.price),
          available: data.available,
          offeringMode: data.offeringMode,
        },
      );
      toast.success("Availability updated");
      setEditing(false);
      onUpdated?.();
    } catch (err) {
      toast.error("Failed to update availability", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  const availabilityBadge = (
    <Badge
      variant={availability.available ? "secondary" : "outline"}
      className={
        availability.available ? "" : "border-none bg-status-draft-subtle text-status-draft"
      }
    >
      {availability.available ? "Available" : "Unavailable"}
    </Badge>
  );

  if (isEditing) {
    return (
      <EntityCard
        mode="edit"
        header={
          <div className="flex flex-col items-start gap-1">
            <div className="flex flex-row items-center gap-3">
              <h2 className="text-[18px] font-semibold text-foreground">
                {availability.productName}
              </h2>
              {availabilityBadge}
            </div>
            <p className="text-sm text-muted-foreground">{availability.depotName}</p>
          </div>
        }
        onSave={handleSubmit(onSubmit)}
        onCancel={() => {
          reset();
          setEditing(false);
        }}
        isSaving={isSubmitting}
      >
        <EntityCardRow label="Stock quantity" error={errors.stockQuantity?.message}>
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.stockQuantity}
            {...register("stockQuantity", { required: "Required." })}
          />
        </EntityCardRow>

        <EntityCardRow label="Cost" error={errors.cost?.message}>
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.cost}
            {...register("cost", { required: "Required." })}
          />
        </EntityCardRow>

        <EntityCardRow label="Price" error={errors.price?.message}>
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.price}
            {...register("price", { required: "Required." })}
          />
        </EntityCardRow>

        <EntityCardRow label="Available">
          <Controller
            name="available"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={AVAILABLE_OPTIONS}
                value={String(field.value) as "true" | "false"}
                onChange={(v) => field.onChange(v === "true")}
                idPrefix="edit-availability-available"
                size="sm"
              />
            )}
          />
        </EntityCardRow>

        <EntityCardRow label="Offering mode" last>
          <Controller
            name="offeringMode"
            control={control}
            render={({ field }) => (
              <RadioOptionGroup
                options={OFFERING_MODE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                idPrefix="edit-availability-offeringMode"
                size="sm"
              />
            )}
          />
        </EntityCardRow>
      </EntityCard>
    );
  }

  return (
    <EntityCard
      mode="view"
      title={availability.productName}
      badge={availabilityBadge}
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <EntityCardRow label="Product status">
        {PRODUCT_STATUS_LABELS[availability.productStatus]}
      </EntityCardRow>
      <EntityCardRow label="Offering mode">
        {availability.offeringMode
          ? (OFFERING_MODE_LABELS[availability.offeringMode] ?? availability.offeringMode)
          : "—"}
      </EntityCardRow>
      <EntityCardRow label="Depot location">{availability.depotLocation || "—"}</EntityCardRow>
      <EntityCardRow label="Depot">{availability.depotName}</EntityCardRow>
      <EntityCardRow label="Stock quantity">{availability.stockQuantity}</EntityCardRow>
      <EntityCardRow label="Cost">{availability.cost}</EntityCardRow>
      <EntityCardRow label="Price" last>
        {availability.price}
      </EntityCardRow>
    </EntityCard>
  );
}
