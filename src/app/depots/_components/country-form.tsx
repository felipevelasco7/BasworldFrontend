"use client";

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

type ViewProps = {
  mode: "view";
  country: Country;
  onEdit: () => void;
  onClose: () => void;
};

type CreateProps = {
  mode: "create";
  onCreated: (country: Country) => void;
  onClose: () => void;
};

type EditProps = {
  mode: "edit";
  country: Country;
  onUpdated: (country: Country) => void;
  onClose: () => void;
};

type CountryFormProps = ViewProps | CreateProps | EditProps;

export function CountryForm(props: CountryFormProps) {
  if (props.mode === "view") {
    return (
      <EntityCard
        mode="view"
        title={props.country.name}
        onEdit={props.onEdit}
        onClose={props.onClose}
        asModal
      >
        <EntityCardRow label="Code">{props.country.code}</EntityCardRow>
        <EntityCardRow label="Currency" last>
          {props.country.currency}
        </EntityCardRow>
      </EntityCard>
    );
  }

  const editProps = props.mode === "edit" ? props : null;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: editProps
      ? {
          name: editProps.country.name,
          code: editProps.country.code,
          currency: editProps.country.currency,
        }
      : { name: "", code: "", currency: "" },
  });

  async function onSubmit(data: FormValues) {
    try {
      if (editProps) {
        const updated = await updateCountry(String(editProps.country.id), {
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        editProps.onUpdated(updated);
        toast.success("Country updated");
      } else {
        const created = await createCountry({
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        (props as CreateProps).onCreated(created);
        toast.success("Country created");
      }
      props.onClose();
    } catch (error) {
      toast.error(
        editProps ? "We couldn't update this country." : "We couldn't add this country.",
        {
          description: error instanceof Error ? error.message : "Please try again in a moment.",
        },
      );
    }
  }

  const codeRow = (
    <EntityCardRow label="Code" required error={errors.code?.message}>
      <Input
        className="h-8 text-[13px] uppercase"
        placeholder="e.g. NL"
        aria-invalid={!!errors.code}
        {...register("code", {
          required: "Required.",
          minLength: { value: 2, message: "Min 2 characters." },
          maxLength: { value: 10, message: "Max 10 characters." },
        })}
      />
    </EntityCardRow>
  );

  const currencyRow = (
    <EntityCardRow label="Currency" required error={errors.currency?.message} last>
      <Input
        className="h-8 text-[13px]"
        placeholder="e.g. EUR"
        aria-invalid={!!errors.currency}
        {...register("currency", {
          required: "Required.",
          minLength: { value: 3, message: "Min 3 characters." },
          maxLength: { value: 10, message: "Max 10 characters." },
        })}
      />
    </EntityCardRow>
  );

  if (editProps) {
    return (
      <EntityCard
        mode="edit"
        header={
          <EntityCardNameInput
            error={errors.name?.message}
            {...register("name", {
              required: "Required.",
              minLength: { value: 2, message: "Min 2 characters." },
            })}
          />
        }
        onSave={handleSubmit(onSubmit)}
        onCancel={props.onClose}
        isSaving={isSubmitting}
        asModal
      >
        {codeRow}
        {currencyRow}
      </EntityCard>
    );
  }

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
          aria-invalid={!!errors.name}
          {...register("name", {
            required: "Required.",
            minLength: { value: 2, message: "Min 2 characters." },
          })}
        />
      </EntityCardRow>
      {codeRow}
      {currencyRow}
    </EntityCard>
  );
}
