"use client";

import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateDepot } from "@/lib/api/depots";
import type { Depot, DepotStatus, DepotFilterOptions } from "@/lib/types/depot";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type FormValues = {
  name: string;
  description: string;
  address: string;
  status: DepotStatus;
};

const STATUS_OPTIONS: { value: DepotStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

const STATUS_SELECTED_CLASSES: Record<DepotStatus, string> = {
  ACTIVE: "border-primary bg-secondary text-secondary-foreground",
  INACTIVE: "border-muted-foreground bg-muted text-foreground",
};

const STATUS_INDICATOR_CLASSES: Record<DepotStatus, string> = {
  ACTIVE: "",
  INACTIVE: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
};

const STATUS_UNSELECTED = "border-border bg-card text-muted-foreground";

interface EditDepotFormProps {
  depot: Depot;
  filterOptions: DepotFilterOptions;
  countryName: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditDepotForm({
  depot,
  filterOptions,
  countryName,
  onSaved,
  onCancel,
}: EditDepotFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: depot.name,
      description: depot.description ?? "",
      address: depot.address ?? "",
      status: depot.status,
    },
  });

  async function onSubmit(data: FormValues) {
    try {
      await updateDepot(String(depot.id), {
        name: data.name,
        description: data.description,
        address: data.address,
        status: data.status,
        countryId: depot.countryId,
      });
      toast.success("Depot updated");
      onSaved();
    } catch (err) {
      toast.error("Failed to update depot", {
        description: err instanceof Error ? err.message : "Something went wrong.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name */}
      <div className="mb-6">
        <div className="flex flex-col gap-1">
          <Input
            className="h-9.5 text-lg font-bold"
            aria-invalid={!!errors.name}
            {...register("name", { required: "Depot name is required." })}
          />
          {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
        </div>
      </div>

      {/* Fields */}
      <div className="space-y-4 border-t border-border pt-4">
        {/* Description */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <div className="sm:col-span-2">
            <Textarea className="min-h-15 text-[13.5px]" {...register("description")} />
          </div>
        </div>

        {/* Address */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Address</p>
          <div className="sm:col-span-2">
            <Input className="h-9.5 text-[13.5px]" {...register("address")} />
          </div>
        </div>

        {/* Country (read-only display) */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Country</p>
          <p className="sm:col-span-2 text-sm text-foreground">{countryName}</p>
        </div>

        {/* Status */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Status</p>
          <div className="sm:col-span-2">
            <RadioGroup defaultValue={depot.status} onValueChange={(value) => {}}>
              <div className="flex gap-2">
                {STATUS_OPTIONS.map((option) => (
                  <div key={option.value} className="flex items-center gap-2">
                    <label
                      className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
                        depot.status === option.value
                          ? STATUS_SELECTED_CLASSES[option.value]
                          : STATUS_UNSELECTED
                      }`}
                    >
                      <RadioGroupItem
                        value={option.value}
                        id={`status-${option.value}`}
                        className={STATUS_INDICATOR_CLASSES[option.value]}
                        {...register("status")}
                      />
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="gap-2">
          {isSubmitting && <Loader2 size={14} className="animate-spin" />}
          Save Depot
        </Button>
      </div>
    </form>
  );
}
