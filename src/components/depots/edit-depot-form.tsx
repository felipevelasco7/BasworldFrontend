"use client";

import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { updateDepot } from "@/lib/api/depots";
import type { Depot, DepotStatus } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { EditFormShell } from "@/components/shared/edit-form-shell";
import { cn } from "@/lib/utils";

type FormValues = {
  name: string;
  description: string;
  location: string;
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

type EditDepotFormProps = Readonly<{
  depot: Depot;
  country: Country;
  onSaved: (updatedDepot: Pick<Depot, "name" | "description" | "location" | "status">) => void;
  onCancel: () => void;
}>;

export function EditDepotForm({ depot, country, onSaved, onCancel }: EditDepotFormProps) {
  const statusLabelId = "edit-depot-status-label";
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      name: depot.name,
      description: depot.description ?? "",
      location: depot.location ?? "",
      status: depot.status,
    },
  });

  async function onSubmit(data: FormValues) {
    try {
      await updateDepot(String(depot.id), {
        name: data.name,
        description: data.description,
        location: data.location,
        status: data.status,
        countryId: depot.countryId,
      });
      toast.success("Depot updated");
      onSaved({
        name: data.name,
        description: data.description,
        location: data.location,
        status: data.status,
      });
    } catch (err) {
      toast.error("We couldn't save your changes.", {
        description: err instanceof Error ? err.message : "Please try again in a moment.",
      });
    }
  }

  return (
    <EditFormShell
      header={
        <div className="flex flex-col gap-1">
          <Input
            autoComplete="organization"
            className="h-9.5 text-lg font-bold"
            aria-invalid={!!errors.name}
            {...register("name", { required: "Depot name is required." })}
          />
          {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
        </div>
      }
      onCancel={onCancel}
      onSave={handleSubmit(onSubmit)}
      isSaving={isSubmitting}
    >
      {/* Description */}
      <div className="flex items-start justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Description</p>
        <div className="flex w-64 flex-col gap-1">
          <Textarea
            className="min-h-15 text-[13.5px]"
            autoComplete="off"
            {...register("description")}
          />
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Location</p>
        <Input className="h-8 w-64 text-[13px]" autoComplete="off" {...register("location")} />
      </div>

      {/* Country (read-only) */}
      <div className="flex items-center justify-between border-b border-border py-3">
        <p className="text-[13px] font-bold text-foreground">Country</p>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[13px] text-foreground">{country.name}</span>
          <span className="text-[12px] text-muted-foreground">{country.currency}</span>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between py-3">
        <p id={statusLabelId} className="text-[13px] font-bold text-foreground">
          Status
        </p>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <RadioGroup
              aria-labelledby={statusLabelId}
              value={field.value}
              onValueChange={field.onChange}
              className="flex w-auto gap-2"
            >
              {STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`edit-depot-status-${option.value}`}
                  className={cn(
                    "flex h-8 cursor-pointer select-none items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors",
                    field.value === option.value
                      ? STATUS_SELECTED_CLASSES[option.value]
                      : STATUS_UNSELECTED,
                  )}
                >
                  <RadioGroupItem
                    value={option.value}
                    id={`edit-depot-status-${option.value}`}
                    className={cn(
                      "pointer-events-none size-3",
                      STATUS_INDICATOR_CLASSES[option.value],
                    )}
                  />
                  {option.label}
                </label>
              ))}
            </RadioGroup>
          )}
        />
      </div>
    </EditFormShell>
  );
}
