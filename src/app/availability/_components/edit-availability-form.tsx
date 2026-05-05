"use client";

import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";

import type { ProductAvailability, OfferingMode } from "@/lib/types/product";
import { updateProductAvailability } from "@/lib/api/products";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

type FormValues = {
  stockQuantity: string;
  cost: string;
  price: string;
  available: boolean;
  offeringMode: OfferingMode;
};

const AVAILABLE_OPTIONS: { value: boolean; label: string }[] = [
  { value: true, label: "Available" },
  { value: false, label: "Unavailable" },
];

const AVAILABLE_SELECTED_CLASSES: Record<string, string> = {
  true: "border-primary bg-secondary text-secondary-foreground",
  false: "border-status-draft bg-status-draft-subtle text-status-draft",
};

const AVAILABLE_INDICATOR_CLASSES: Record<string, string> = {
  true: "",
  false: "data-checked:border-status-draft data-checked:bg-status-draft",
};

const OFFERING_MODE_OPTIONS: { value: OfferingMode; label: string }[] = [
  { value: "MANDATORY", label: "Mandatory" },
  { value: "OPT_IN", label: "Opt-in" },
  { value: "OPT_OUT", label: "Opt-out" },
];

const OFFERING_SELECTED_CLASSES: Record<OfferingMode, string> = {
  MANDATORY: "border-destructive bg-destructive/10 text-destructive",
  OPT_IN: "border-blue-300 bg-blue-100 text-blue-700",
  OPT_OUT: "border-purple-300 bg-purple-100 text-purple-700",
};

const OFFERING_INDICATOR_CLASSES: Record<OfferingMode, string> = {
  MANDATORY: "data-checked:border-destructive data-checked:bg-destructive",
  OPT_IN: "data-checked:border-blue-500 data-checked:bg-blue-500",
  OPT_OUT: "data-checked:border-purple-500 data-checked:bg-purple-500",
};

const UNSELECTED = "border-border bg-card text-muted-foreground";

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
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-border px-6 py-4">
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
        <div className="flex items-center gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-[13px]">
                Cancel
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to cancel? All unsaved changes will be lost.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep editing</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onCancel}>
                  Discard
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button
            size="sm"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            className="text-[13px]"
          >
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="px-6 py-2">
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
          <div>
            <Controller
              name="available"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  value={String(field.value)}
                  onValueChange={(v) => field.onChange(v === "true")}
                  className="flex gap-2"
                >
                  {AVAILABLE_OPTIONS.map(({ value, label }) => (
                    <div
                      key={String(value)}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "flex h-8 cursor-pointer select-none items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
                        field.value === value
                          ? AVAILABLE_SELECTED_CLASSES[String(value)]
                          : UNSELECTED,
                      )}
                    >
                      <RadioGroupItem
                        value={String(value)}
                        id={`edit-available-${value}`}
                        className={cn(
                          "pointer-events-none size-3",
                          AVAILABLE_INDICATOR_CLASSES[String(value)],
                        )}
                      />
                      {label}
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>
        </div>

        {/* Offering mode */}
        <div className="flex items-center justify-between py-3">
          <p className="text-[13px] font-bold text-foreground">Offering mode</p>
          <div>
            <Controller
              name="offeringMode"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-2"
                >
                  {OFFERING_MODE_OPTIONS.map(({ value, label }) => (
                    <div
                      key={value}
                      onClick={() => field.onChange(value)}
                      className={cn(
                        "flex h-8 cursor-pointer select-none items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
                        field.value === value ? OFFERING_SELECTED_CLASSES[value] : UNSELECTED,
                      )}
                    >
                      <RadioGroupItem
                        value={value}
                        id={`edit-offeringMode-${value}`}
                        className={cn(
                          "pointer-events-none size-3",
                          OFFERING_INDICATOR_CLASSES[value],
                        )}
                      />
                      {label}
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
