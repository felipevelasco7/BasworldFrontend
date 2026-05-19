"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { updateCountry } from "@/lib/api/countries";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type EditCountrySheetProps = Readonly<{
  country: Country;
  onCountryUpdated: (country: Country) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

type CountryErrors = {
  name?: string;
  code?: string;
  currency?: string;
};

export function EditCountrySheet({
  country,
  onCountryUpdated,
  open,
  onOpenChange,
}: EditCountrySheetProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;
  const setIsOpen = (value: boolean) => {
    if (isControlled) onOpenChange?.(value);
    else setInternalOpen(value);
  };
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(country.name);
  const [code, setCode] = useState(country.code);
  const [currency, setCurrency] = useState(country.currency);
  const [errors, setErrors] = useState<CountryErrors>({});

  useEffect(() => {
    setName(country.name);
    setCode(country.code);
    setCurrency(country.currency);
  }, [country]);

  function resetForm() {
    setName(country.name);
    setCode(country.code);
    setCurrency(country.currency);
    setErrors({});
  }

  function validateForm() {
    const nextErrors: CountryErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Country name is required.";
    }

    if (!code.trim()) {
      nextErrors.code = "Country code is required.";
    }

    if (!currency.trim()) {
      nextErrors.currency = "Currency is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSave() {
    if (!validateForm()) {
      return;
    }

    try {
      setIsSaving(true);
      const updated = await updateCountry(String(country.id), {
        name: name.trim(),
        code: code.trim(),
        currency: currency.trim(),
      });
      onCountryUpdated(updated);
      setErrors({});
      setIsOpen(false);
      toast.success("Country updated");
    } catch (error) {
      toast.error("We couldn't update this country.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Sheet
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          resetForm();
        }
      }}
    >
      {!isControlled && (
        <SheetTrigger asChild>
          <button
            type="button"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-muted group-hover:opacity-100"
            aria-label={`Edit ${country.name}`}
            title="Edit country"
          >
            <Pencil size={14} />
          </button>
        </SheetTrigger>
      )}
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit country</SheetTitle>
          <SheetDescription>Update the country details used by depots.</SheetDescription>
        </SheetHeader>
        <div className="px-4 py-2">
          <label
            htmlFor={`edit-country-name-${country.id}`}
            className="text-sm font-semibold text-muted-foreground"
          >
            Name
          </label>
          <Input
            id={`edit-country-name-${country.id}`}
            autoComplete="country-name"
            aria-invalid={!!errors.name}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (errors.name) {
                setErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            className="mt-1 w-full rounded border px-2 py-1"
          />
          {errors.name && <p className="mt-1 text-[11px] text-destructive">{errors.name}</p>}

          <label
            htmlFor={`edit-country-code-${country.id}`}
            className="mt-3 text-sm font-semibold text-muted-foreground"
          >
            Code
          </label>
          <Input
            id={`edit-country-code-${country.id}`}
            autoComplete="off"
            aria-invalid={!!errors.code}
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (errors.code) {
                setErrors((prev) => ({ ...prev, code: undefined }));
              }
            }}
            className="mt-1 w-full rounded border px-2 py-1 uppercase"
          />
          {errors.code && <p className="mt-1 text-[11px] text-destructive">{errors.code}</p>}

          <label
            htmlFor={`edit-country-currency-${country.id}`}
            className="mt-3 text-sm font-semibold text-muted-foreground"
          >
            Currency
          </label>
          <Input
            id={`edit-country-currency-${country.id}`}
            autoComplete="off"
            aria-invalid={!!errors.currency}
            value={currency}
            onChange={(event) => {
              setCurrency(event.target.value);
              if (errors.currency) {
                setErrors((prev) => ({ ...prev, currency: undefined }));
              }
            }}
            className="mt-1 w-full rounded border px-2 py-1"
          />
          {errors.currency && (
            <p className="mt-1 text-[11px] text-destructive">{errors.currency}</p>
          )}
        </div>
        <SheetFooter>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                resetForm();
                setIsOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save country"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
