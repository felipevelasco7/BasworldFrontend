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

type CountryFormProps = CreateProps | EditProps;

export function CountryForm(props: CountryFormProps) {
  const isEdit = props.mode === "edit";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    defaultValues: isEdit
      ? { name: props.country.name, code: props.country.code, currency: props.country.currency }
      : { name: "", code: "", currency: "" },
  });

  async function onSubmit(data: FormValues) {
    try {
      if (isEdit) {
        const updated = await updateCountry(String(props.country.id), {
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        props.onUpdated(updated);
        toast.success("Country updated");
      } else {
        const created = await createCountry({
          name: data.name.trim(),
          code: data.code.trim(),
          currency: data.currency.trim(),
        });
        props.onCreated(created);
        toast.success("Country created");
      }
      props.onClose();
    } catch (error) {
      toast.error(isEdit ? "We couldn't update this country." : "We couldn't add this country.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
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

  if (isEdit) {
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
