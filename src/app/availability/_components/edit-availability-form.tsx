"use client";

import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

import type { ProductAvailability, OfferingMode } from "@/lib/types/product";
import { updateProductAvailability } from "@/lib/api/products";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EditFormShell } from "@/components/shared/edit-form-shell";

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
    selectedClassName: "border-blue-300 bg-blue-100 text-blue-700",
    indicatorClassName: "data-checked:border-blue-500 data-checked:bg-blue-500",
  },
  {
    value: "OPT_OUT",
    label: "Opt-out",
    selectedClassName: "border-purple-300 bg-purple-100 text-purple-700",
    indicatorClassName: "data-checked:border-purple-500 data-checked:bg-purple-500",
  },
];

interface EditAvailabilityFormProps {
  availability: ProductAvailability;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditAvailabilityForm({
  availability,
  onSaved,
  onCancel,
}: EditAvailabilityFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      stockQuantity: String(availability.stockQuantity),
      cost: availability.cost !== undefined ? String(availability.cost) : "",
      price: availability.price !== undefined ? String(availability.price) : "",
      available: availability.available,
      offeringMode: availability.offeringMode,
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
      onSaved();
    } catch (err) {
      toast.error("Failed to update availability", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <EditFormShell
      header={
        <div className="flex flex-col items-start gap-1">
          <div className="flex flex-row items-center gap-3">
            <h2 className="text-[18px] font-semibold text-foreground">
              {availability.productName}
            </h2>
            <Badge
              variant={availability.available ? "secondary" : "outline"}
              className={
                availability.available ? "" : "border-none bg-status-draft-subtle text-status-draft"
              }
            >
              {availability.available ? "Available" : "Unavailable"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{availability.depotName}</p>
        </div>
      }
      onCancel={onCancel}
      onSave={handleSubmit(onSubmit)}
      isSaving={isSubmitting}
    >
      {/* Stock quantity */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Stock quantity</p>
        <div className="flex flex-col items-end gap-1">
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.stockQuantity}
            {...register("stockQuantity", { required: "Required." })}
          />
          {errors.stockQuantity && (
            <p className="text-[11px] text-destructive">{errors.stockQuantity.message}</p>
          )}
        </div>
      </div>

      {/* Cost */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Cost</p>
        <div className="flex flex-col items-end gap-1">
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.cost}
            {...register("cost", { required: "Required." })}
          />
          {errors.cost && <p className="text-[11px] text-destructive">{errors.cost.message}</p>}
        </div>
      </div>

      {/* Price */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Price</p>
        <div className="flex flex-col items-end gap-1">
          <Input
            type="number"
            className="h-8 w-32 text-[13px]"
            aria-invalid={!!errors.price}
            {...register("price", { required: "Required." })}
          />
          {errors.price && <p className="text-[11px] text-destructive">{errors.price.message}</p>}
        </div>
      </div>

      {/* Available */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Available</p>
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
      </div>

      {/* Offering mode */}
      <div className="flex items-center justify-between py-3">
        <p className="text-[13px] font-bold text-foreground">Offering mode</p>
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
      </div>
    </EditFormShell>
  );
}
