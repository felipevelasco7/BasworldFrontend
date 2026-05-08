"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { createCountry } from "@/lib/api/countries";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type CreateCountrySheetProps = Readonly<{
  triggerLabel?: string;
  triggerClassName?: string;
  onCountryCreated: (country: Country) => void;
}>;

type NewCountryErrors = {
  name?: string;
  code?: string;
  currency?: string;
};

export function CreateCountrySheet({
  triggerLabel = "Add country",
  triggerClassName,
  onCountryCreated,
}: CreateCountrySheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryCode, setNewCountryCode] = useState("");
  const [newCountryCurrency, setNewCountryCurrency] = useState("");
  const [newCountryErrors, setNewCountryErrors] = useState<NewCountryErrors>({});

  function resetForm() {
    setNewCountryName("");
    setNewCountryCode("");
    setNewCountryCurrency("");
    setNewCountryErrors({});
  }

  function validateForm() {
    const errors: NewCountryErrors = {};

    if (!newCountryName.trim()) {
      errors.name = "Country name is required.";
    }

    if (!newCountryCode.trim()) {
      errors.code = "Country code is required.";
    }

    if (!newCountryCurrency.trim()) {
      errors.currency = "Currency is required.";
    }

    setNewCountryErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleCreateCountry() {
    if (!validateForm()) {
      return;
    }

    try {
      setIsCreating(true);
      const created = await createCountry({
        name: newCountryName.trim(),
        code: newCountryCode.trim(),
        currency: newCountryCurrency.trim(),
      });
      onCountryCreated(created);
      resetForm();
      setIsOpen(false);
      toast.success("Country created");
    } catch (error) {
      toast.error("We couldn't add this country.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button type="button" aria-label={triggerLabel} className={cn("gap-1.5", triggerClassName)}>
          <Plus className="h-4 w-4" />
          <span>{triggerLabel}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Add country</SheetTitle>
          <SheetDescription>Create a country so it can be selected for depots.</SheetDescription>
        </SheetHeader>
        <div className="px-4 py-2">
          <label htmlFor="new-country-name" className="text-sm font-semibold text-muted-foreground">
            Name
          </label>
          <Input
            id="new-country-name"
            autoComplete="country-name"
            aria-invalid={!!newCountryErrors.name}
            value={newCountryName}
            onChange={(event) => {
              setNewCountryName(event.target.value);
              if (newCountryErrors.name) {
                setNewCountryErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            className="mt-1 w-full rounded border px-2 py-1"
          />
          {newCountryErrors.name && (
            <p className="mt-1 text-[11px] text-destructive">{newCountryErrors.name}</p>
          )}

          <label
            htmlFor="new-country-code"
            className="mt-3 text-sm font-semibold text-muted-foreground"
          >
            Code
          </label>
          <Input
            id="new-country-code"
            autoComplete="off"
            aria-invalid={!!newCountryErrors.code}
            value={newCountryCode}
            onChange={(event) => {
              setNewCountryCode(event.target.value);
              if (newCountryErrors.code) {
                setNewCountryErrors((prev) => ({ ...prev, code: undefined }));
              }
            }}
            placeholder="e.g. GB"
            className="mt-1 w-full rounded border px-2 py-1 uppercase"
          />
          {newCountryErrors.code && (
            <p className="mt-1 text-[11px] text-destructive">{newCountryErrors.code}</p>
          )}

          <p className="mt-1 text-[11px] text-muted-foreground">Enter the country code manually.</p>

          <label
            htmlFor="new-country-currency"
            className="mt-3 text-sm font-semibold text-muted-foreground"
          >
            Currency
          </label>
          <Input
            id="new-country-currency"
            autoComplete="off"
            aria-invalid={!!newCountryErrors.currency}
            value={newCountryCurrency}
            onChange={(event) => {
              setNewCountryCurrency(event.target.value);
              if (newCountryErrors.currency) {
                setNewCountryErrors((prev) => ({ ...prev, currency: undefined }));
              }
            }}
            className="mt-1 w-full rounded border px-2 py-1"
          />
          {newCountryErrors.currency && (
            <p className="mt-1 text-[11px] text-destructive">{newCountryErrors.currency}</p>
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
            <Button type="button" onClick={handleCreateCountry} disabled={isCreating}>
              {isCreating ? "Creating..." : "Create country"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
