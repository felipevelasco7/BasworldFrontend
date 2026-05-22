"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createCountry, updateCountry } from "@/lib/api/countries";
import type { Country } from "@/lib/types/country";
import { Input } from "@/components/ui/input";
import { EntityCard, EntityCardNameInput, EntityCardRow } from "@/components/shared/entity-card";

type FormValues = {
  name: string;
  code: string;
  currency: string;
};

type CountryFormProps =
  | { mode: "view"; country: Country; onClose: () => void; onUpdated?: (c: Country) => void }
  | { mode: "edit"; country: Country; onClose: () => void; onUpdated?: (c: Country) => void }
  | { mode: "create"; onCreated: (c: Country) => void; onClose: () => void };

export function CountryForm(props: CountryFormProps) {
  const [isEditing, setIsEditing] = useState(props.mode === "edit");
  const [currentCountry, setCurrentCountry] = useState<Country | null>(
    props.mode !== "create" ? props.country : null,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues:
      props.mode !== "create"
        ? { name: props.country.name, code: props.country.code, currency: props.country.currency }
        : { name: "", code: "", currency: "" },
  });

  async function onSubmit(data: FormValues) {
    try {
      if (props.mode === "create") {
        const created = await createCountry({
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        toast.success("Country created");
        props.onCreated(created);
        props.onClose();
      } else {
        const updated = await updateCountry(String(currentCountry!.id), {
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        toast.success("Country updated");
        setCurrentCountry(updated);
        setIsEditing(false);
        props.onUpdated?.(updated);
      }
    } catch (error) {
      toast.error(
        props.mode === "create"
          ? "We couldn't add this country."
          : "We couldn't update this country.",
        { description: error instanceof Error ? error.message : "Please try again in a moment." },
      );
    }
  }

  const codeRow = (
    <EntityCardRow label="Code" required error={errors.code?.message}>
      <Input
        className="h-8 text-[13px]"
        placeholder="e.g. NL"
        aria-label="Code"
        aria-invalid={!!errors.code}
        {...register("code", { required: "Code is required." })}
      />
    </EntityCardRow>
  );

  const currencyRow = (
    <EntityCardRow label="Currency" required error={errors.currency?.message} last>
      <Input
        className="h-8 text-[13px]"
        placeholder="e.g. EUR"
        aria-label="Currency"
        aria-invalid={!!errors.currency}
        {...register("currency", { required: "Currency is required." })}
      />
    </EntityCardRow>
  );

  // View mode
  if (!isEditing && currentCountry) {
    return (
      <EntityCard
        mode="view"
        title={currentCountry.name}
        onEdit={() => setIsEditing(true)}
        onClose={props.onClose}
        asModal
      >
        <EntityCardRow label="Code">{currentCountry.code}</EntityCardRow>
        <EntityCardRow label="Currency" last>
          {currentCountry.currency}
        </EntityCardRow>
      </EntityCard>
    );
  }

  // Edit mode
  if (isEditing && currentCountry) {
    return (
      <EntityCard
        mode="edit"
        header={
          <EntityCardNameInput
            error={errors.name?.message}
            {...register("name", { required: "Name is required." })}
          />
        }
        onSave={handleSubmit(onSubmit)}
        onCancel={() => {
          reset();
          setIsEditing(false);
        }}
        isSaving={isSubmitting}
        asModal
      >
        {codeRow}
        {currencyRow}
      </EntityCard>
    );
  }

  // Create mode
  return (
    <EntityCard
      mode="create"
      title="Add country"
      onSave={handleSubmit(onSubmit)}
      onCancel={props.onClose}
      isSaving={isSubmitting}
      asModal
    >
      <EntityCardRow label="Name" required error={errors.name?.message}>
        <Input
          className="h-8 text-[13px]"
          placeholder="e.g. Netherlands"
          aria-label="Name"
          aria-invalid={!!errors.name}
          {...register("name", { required: "Name is required." })}
        />
      </EntityCardRow>
      {codeRow}
      {currencyRow}
    </EntityCard>
  );
}
