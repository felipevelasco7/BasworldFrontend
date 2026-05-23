"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import { createDepot, updateDepot } from "@/lib/api/depots";
import type { Depot, DepotStatus } from "@/lib/types/depot";
import { DEPOT_STATUS_CONFIG } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

type FormValues = {
  name: string;
  description: string;
  location: string;
  status: DepotStatus;
  country: string | null;
};

const STATUS_OPTIONS: RadioOption<DepotStatus>[] = [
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

function formatDate(date: string | number) {
  if (!date) return "—";
  try {
    const dateObj = new Date(date);
    if (Number.isNaN(dateObj.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(dateObj);
  } catch {
    return "Invalid date";
  }
}

type DepotFormProps =
  | {
      mode: "view" | "edit";
      depot: Depot;
      country: Country;
      onEditingChange?: (isEditing: boolean) => void;
      onUpdated?: (updated: Depot) => void;
      onClose?: () => void;
    }
  | {
      mode: "create";
      countries: Country[];
      onCreated: (depot: Depot) => void;
      onClose: () => void;
    };

export function DepotForm(props: DepotFormProps) {
  const [isEditing, setIsEditing] = useState(props.mode === "edit");
  const [currentDepot, setCurrentDepot] = useState<Depot | null>(
    props.mode !== "create" ? props.depot : null,
  );

  function setEditing(value: boolean) {
    setIsEditing(value);
    if (props.mode !== "create") props.onEditingChange?.(value);
  }

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues:
      props.mode !== "create"
        ? {
            name: props.depot.name,
            description: props.depot.description ?? "",
            location: props.depot.location ?? "",
            status: props.depot.status,
            country: null,
          }
        : {
            name: "",
            description: "",
            location: "",
            status: "ACTIVE" as DepotStatus,
            country: null,
          },
  });

  async function onSubmit(data: FormValues) {
    try {
      if (props.mode === "create") {
        const selectedCountry = props.countries.find((c) => c.name === data.country);
        if (!selectedCountry) {
          toast.error("Please select a country.");
          return;
        }
        const created = await createDepot({
          name: data.name,
          countryId: selectedCountry.id,
          description: data.description,
          location: data.location,
          status: data.status,
        });
        toast.success("Depot created");
        props.onCreated(created);
        props.onClose();
      } else {
        await updateDepot(String(currentDepot!.id), {
          name: data.name,
          description: data.description,
          location: data.location,
          status: data.status,
          countryId: currentDepot!.countryId,
        });
        const updated: Depot = {
          ...currentDepot!,
          name: data.name,
          description: data.description,
          location: data.location,
          status: data.status,
        };
        toast.success("Depot updated");
        setCurrentDepot(updated);
        setEditing(false);
        props.onUpdated?.(updated);
      }
    } catch (err) {
      toast.error(
        props.mode === "create"
          ? "We couldn't create the depot."
          : "We couldn't save your changes.",
        { description: err instanceof Error ? err.message : "Please try again in a moment." },
      );
    }
  }

  const countryRow = (
    <EntityCardRow label="Country" required error={errors.country?.message}>
      <Controller
        name="country"
        control={control}
        rules={{ required: "Please select a country." }}
        render={({ field, fieldState }) => {
          const countries = props.mode === "create" ? props.countries : [];
          return (
            <Combobox items={countries} value={field.value} onValueChange={field.onChange}>
              <ComboboxInput
                placeholder="Select a country..."
                className="h-8 w-56 [&_input]:text-[13px]"
                aria-invalid={fieldState.invalid}
              />
              <ComboboxContent>
                <ComboboxList>
                  {(c: Country) => (
                    <ComboboxItem key={c.id} value={c.name}>
                      {c.name}
                    </ComboboxItem>
                  )}
                </ComboboxList>
                <ComboboxEmpty>No countries found</ComboboxEmpty>
              </ComboboxContent>
            </Combobox>
          );
        }}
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
            idPrefix="depot-status"
            size="sm"
          />
        )}
      />
    </EntityCardRow>
  );

  // Create mode
  if (props.mode === "create") {
    return (
      <EntityCard
        mode="create"
        title="Create depot"
        onSave={handleSubmit(onSubmit)}
        onCancel={props.onClose}
        isSaving={isSubmitting}
        asModal
      >
        <EntityCardRow label="Name" required error={errors.name?.message}>
          <Input
            className="h-8 text-[13px]"
            placeholder="e.g. London Central Hub"
            aria-label="Name"
            aria-invalid={!!errors.name}
            autoComplete="organization"
            {...register("name", { required: "Depot name is required." })}
          />
        </EntityCardRow>
        {countryRow}
        <EntityCardRow label="Location">
          <Input
            className="h-8 text-[13px]"
            placeholder="e.g. London Central Yard"
            autoComplete="off"
            {...register("location")}
          />
        </EntityCardRow>
        <EntityCardRow label="Description" align="start">
          <Textarea
            className="min-h-15 w-56 text-[13.5px]"
            autoComplete="off"
            {...register("description")}
          />
        </EntityCardRow>
        {statusRow}
      </EntityCard>
    );
  }

  // Edit mode
  if (isEditing) {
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
        onCancel={() => {
          reset();
          setEditing(false);
        }}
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
            <span className="text-[13px] text-foreground">{props.country.name}</span>
            <span className="text-[12px] text-muted-foreground">{props.country.currency}</span>
          </div>
        </EntityCardRow>
        {statusRow}
      </EntityCard>
    );
  }

  // View mode
  const statusConfig = DEPOT_STATUS_CONFIG[currentDepot!.status] ?? {};
  return (
    <EntityCard
      mode="view"
      title={currentDepot!.name}
      badge={
        <Badge variant={statusConfig.variant} className={statusConfig.className}>
          {currentDepot!.status === "ACTIVE"
            ? "Active"
            : currentDepot!.status === "ARCHIVED"
              ? "Archived"
              : "Draft"}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={props.onClose}
    >
      <EntityCardRow label="Country">
        <div className="flex flex-col items-end gap-1">
          <span>{props.country.name}</span>
          <span className="text-[12px] text-muted-foreground">{props.country.currency}</span>
        </div>
      </EntityCardRow>
      <EntityCardRow label="Description">{currentDepot!.description || "—"}</EntityCardRow>
      <EntityCardRow label="Location">{currentDepot!.location || "—"}</EntityCardRow>
      <EntityCardRow label="Created at">{formatDate(currentDepot!.createdAt)}</EntityCardRow>
      <EntityCardRow label="Updated at" last>
        {formatDate(currentDepot!.updatedAt)}
      </EntityCardRow>
    </EntityCard>
  );
}
