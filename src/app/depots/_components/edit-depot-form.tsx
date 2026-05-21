"use client";

import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { updateDepot } from "@/lib/api/depots";
import type { Depot, DepotStatus } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";

type FormValues = {
  name: string;
  description: string;
  location: string;
  status: DepotStatus;
};

const STATUS_OPTIONS: RadioOption<DepotStatus>[] = [
  {
    value: "ACTIVE",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "INACTIVE",
    label: "Inactive",
    selectedClassName: "border-muted-foreground bg-muted text-foreground",
    indicatorClassName: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
  },
];

type EditDepotFormProps = Readonly<{
  depot: Depot;
  country: Country;
  onSaved: (updatedDepot: Depot) => void;
  onCancel: () => void;
}>;

export function EditDepotForm({ depot, country, onSaved, onCancel }: EditDepotFormProps) {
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
        ...depot,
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
    <EntityCard
      mode="edit"
      header={
        <EntityCardNameInput
          autoComplete="organization"
          error={errors.name?.message}
          {...register("name", { required: "Depot name is required." })}
        />
      }
      onSave={handleSubmit(onSubmit)}
      onCancel={onCancel}
      isSaving={isSubmitting}
    >
      <EntityCardRow label="Description" align="start">
        <Textarea
          className="min-h-15 w-64 text-[13.5px]"
          autoComplete="off"
          {...register("description")}
        />
      </EntityCardRow>

      <EntityCardRow label="Location">
        <Input className="h-8 w-64 text-[13px]" autoComplete="off" {...register("location")} />
      </EntityCardRow>

      <EntityCardRow label="Country">
        <div className="flex flex-col items-end gap-1">
          <span className="text-[13px] text-foreground">{country.name}</span>
          <span className="text-[12px] text-muted-foreground">{country.currency}</span>
        </div>
      </EntityCardRow>

      <EntityCardRow label="Status" last>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <RadioOptionGroup
              options={STATUS_OPTIONS}
              value={field.value}
              onChange={field.onChange}
              idPrefix="edit-depot-status"
              size="sm"
            />
          )}
        />
      </EntityCardRow>
    </EntityCard>
  );
}
