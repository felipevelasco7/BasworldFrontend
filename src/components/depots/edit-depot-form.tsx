"use client";

import { useForm, Controller } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateDepot } from "@/lib/api/depots";
import type { Depot, DepotStatus } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Name */}
      <div className="mb-6">
        <div className="flex flex-col gap-1">
          <Input
            autoComplete="organization"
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
            <Textarea
              className="min-h-15 text-[13.5px]"
              autoComplete="off"
              {...register("description")}
            />
          </div>
        </div>

        {/* Location */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Location</p>
          <div className="sm:col-span-2">
            <Input className="h-9.5 text-[13.5px]" autoComplete="off" {...register("location")} />
          </div>
        </div>

        {/* Country (read-only display) */}
        <div className="grid grid-cols-1 items-start gap-2 border-b border-border py-3 sm:grid-cols-3 sm:gap-4">
          <p className="text-sm font-semibold text-muted-foreground">Country</p>
          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <p className="text-sm text-foreground">{country.name}</p>
            <div className="text-[12px] text-muted-foreground bg-muted/30 rounded px-2 py-1">
              Currency: <span className="font-semibold text-foreground">{country.currency}</span>
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="grid grid-cols-1 items-start gap-2 py-3 sm:grid-cols-3 sm:gap-4">
          <p id={statusLabelId} className="text-sm font-semibold text-muted-foreground">
            Status
          </p>
          <div className="sm:col-span-2">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  aria-labelledby={statusLabelId}
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-2"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <div key={option.value} className="flex items-center gap-2">
                      <label
                        htmlFor={`edit-depot-status-${option.value}`}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors",
                          field.value === option.value
                            ? STATUS_SELECTED_CLASSES[option.value]
                            : STATUS_UNSELECTED,
                        )}
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`edit-depot-status-${option.value}`}
                          className={cn(STATUS_INDICATOR_CLASSES[option.value])}
                        />
                        {option.label}
                      </label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button type="button" variant="outline" disabled={isSubmitting}>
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

        <Button type="submit" disabled={isSubmitting} className="gap-2">
          {isSubmitting && <Loader2 size={14} className="animate-spin" />}
          Save Depot
        </Button>
      </div>
    </form>
  );
}
