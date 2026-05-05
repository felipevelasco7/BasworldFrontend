"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { createDepot } from "@/lib/api/depots";
import { createCountry, getCountries } from "@/lib/api/countries";
import type { DepotStatus } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

type FormValues = {
  name: string;
  countryId: number | null;
  description: string;
  location: string;
  status: DepotStatus;
};

type NewCountryErrors = {
  name?: string;
  code?: string;
  currency?: string;
};

const STATUS_OPTIONS: { value: DepotStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "ghost" | "link";

const STATUS_BADGE_VARIANT: Record<DepotStatus, BadgeVariant> = {
  ACTIVE: "secondary",
  INACTIVE: "outline",
};

function buildCountryCode(name: string) {
  return name.replaceAll(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

export function CreateDepotForm() {
  const router = useRouter();
  const countryLabelId = "create-depot-country-label";
  const statusLabelId = "create-depot-status-label";
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const countryNames = useMemo(() => countries.map((country) => country.name), [countries]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [isCountrySheetOpen, setIsCountrySheetOpen] = useState(false);

  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryCode, setNewCountryCode] = useState("");
  const [newCountryCurrency, setNewCountryCurrency] = useState("");
  const [isCountryCodeDirty, setIsCountryCodeDirty] = useState(false);
  const [isCreatingCountry, setIsCreatingCountry] = useState(false);
  const [newCountryErrors, setNewCountryErrors] = useState<NewCountryErrors>({});

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      countryId: null,
      description: "",
      location: "",
      status: "ACTIVE",
    },
  });

  useEffect(() => {
    loadCountries();
  }, []);

  async function loadCountries() {
    try {
      setIsLoadingCountries(true);
      const data = await getCountries();
      setCountries(data);
      setCountriesError(null);
      // Debug log so we can see whether countries were returned
      console.debug("loadCountries: fetched", data);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Please try again in a moment.";
      setCountriesError(msg);
      toast.error("We couldn't load the country list.", { description: msg });
    } finally {
      setIsLoadingCountries(false);
    }
  }

  function handleSelectCountry(country: Country) {
    setSelectedCountry(country);
    setValue("countryId", country.id, { shouldDirty: true, shouldValidate: true });
  }

  function resetNewCountryForm() {
    setNewCountryName("");
    setNewCountryCode("");
    setNewCountryCurrency("");
    setIsCountryCodeDirty(false);
    setNewCountryErrors({});
  }

  function validateNewCountry() {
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

  async function onSubmit(data: FormValues) {
    if (!data.countryId) {
      toast.error("Please select a country");
      return;
    }

    try {
      await createDepot({
        name: data.name,
        countryId: data.countryId,
        description: data.description,
        location: data.location,
        status: data.status,
      });
      toast.success("Depot created");
      router.push("/depots");
    } catch (err) {
      toast.error("We couldn't create the depot.", {
        description: err instanceof Error ? err.message : "Please try again in a moment.",
      });
    }
  }

  return (
    <Card className="min-w-0 flex-1 gap-0 py-0 shadow-(--shadow-sm)">
      <CardHeader className="gap-1 border-b border-border px-6 py-4">
        <CardTitle className="text-[14px] font-bold">Depot details</CardTitle>
        <CardDescription>
          Fields marked <span className="text-destructive">*</span> are required.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col px-0 py-0">
        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          {/* Depot name */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label
              htmlFor="depot-name"
              className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
            >
              Depot name <span className="text-destructive">*</span>
            </label>
            <Input
              id="depot-name"
              autoComplete="organization"
              placeholder="e.g. London Central Hub"
              className="h-9.5 text-[13.5px]"
              aria-invalid={!!errors.name}
              {...register("name", { required: "Depot name is required." })}
            />
            {errors.name && <p className="text-[11.5px] text-destructive">{errors.name.message}</p>}
          </div>

          {/* Country */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <p
              id={countryLabelId}
              className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
            >
              Country <span className="text-destructive">*</span>
            </p>
            <p className="text-[11.5px] text-muted-foreground">
              Pick an existing country or add one inline.
            </p>
            {isLoadingCountries ? (
              <div className="text-[13.5px] text-muted-foreground">Loading countries...</div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Controller
                    name="countryId"
                    control={control}
                    rules={{ required: "Please select a country" }}
                    render={({ field }) => (
                      <div className="flex-1">
                        <Combobox
                          items={countryNames}
                          value={selectedCountry?.name ?? ""}
                          onValueChange={(value) => {
                            const country = countries.find((item) => item.name === value);

                            if (!country) {
                              setSelectedCountry(null);
                              field.onChange(null);
                              return;
                            }

                            setSelectedCountry(country);
                            field.onChange(country.id);
                          }}
                        >
                          <ComboboxInput
                            id="depot-country"
                            aria-labelledby={countryLabelId}
                            aria-invalid={!!errors.countryId}
                            autoComplete="country-name"
                            className="h-9.5 w-full [&_input]:text-[13.5px]"
                            placeholder="Select a country..."
                          />
                          <ComboboxContent>
                            <ComboboxList>
                              {(name: string) => {
                                const country = countries.find((item) => item.name === name);

                                return (
                                  <ComboboxItem key={name} value={name}>
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        field.value === country?.id ? "opacity-100" : "opacity-0",
                                      )}
                                    />
                                    <span className="flex-1">{name}</span>
                                    {country && (
                                      <span className="ml-2 text-xs text-muted-foreground">
                                        {country.code}
                                      </span>
                                    )}
                                  </ComboboxItem>
                                );
                              }}
                            </ComboboxList>
                            <ComboboxEmpty>No countries found</ComboboxEmpty>
                          </ComboboxContent>
                        </Combobox>
                      </div>
                    )}
                  />

                  <Sheet open={isCountrySheetOpen} onOpenChange={setIsCountrySheetOpen}>
                    <SheetTrigger asChild>
                      <Button type="button" aria-label="Add a new country">
                        <Plus className="h-4 w-4" />
                        <span>Add country</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right">
                      <SheetHeader>
                        <SheetTitle>Add country</SheetTitle>
                        <SheetDescription>
                          Create a country so it can be selected for this depot.
                        </SheetDescription>
                      </SheetHeader>
                      <div className="px-4 py-2">
                        <label
                          htmlFor="new-country-name"
                          className="text-sm font-semibold text-muted-foreground"
                        >
                          Name
                        </label>
                        <Input
                          id="new-country-name"
                          autoComplete="country-name"
                          aria-invalid={!!newCountryErrors.name}
                          value={newCountryName}
                          onChange={(e) => {
                            const value = e.target.value;
                            setNewCountryName(value);
                            if (newCountryErrors.name) {
                              setNewCountryErrors((prev) => ({ ...prev, name: undefined }));
                            }
                            if (!isCountryCodeDirty) {
                              setNewCountryCode(buildCountryCode(value));
                            }
                          }}
                          className="mt-1 w-full rounded border px-2 py-1"
                        />
                        {newCountryErrors.name && (
                          <p className="mt-1 text-[11px] text-destructive">
                            {newCountryErrors.name}
                          </p>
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
                          onChange={(e) => {
                            setNewCountryCode(buildCountryCode(e.target.value));
                            setIsCountryCodeDirty(true);
                            if (newCountryErrors.code) {
                              setNewCountryErrors((prev) => ({ ...prev, code: undefined }));
                            }
                          }}
                          placeholder="AUTO-GENERATED"
                          className="mt-1 w-full rounded border px-2 py-1 uppercase"
                        />
                        {newCountryErrors.code && (
                          <p className="mt-1 text-[11px] text-destructive">
                            {newCountryErrors.code}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          Required by the backend. Auto-generated from the name, but you can edit
                          it.
                        </p>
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
                          onChange={(e) => {
                            setNewCountryCurrency(e.target.value);
                            if (newCountryErrors.currency) {
                              setNewCountryErrors((prev) => ({ ...prev, currency: undefined }));
                            }
                          }}
                          className="mt-1 w-full rounded border px-2 py-1"
                        />
                        {newCountryErrors.currency && (
                          <p className="mt-1 text-[11px] text-destructive">
                            {newCountryErrors.currency}
                          </p>
                        )}
                      </div>
                      <SheetFooter>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                              resetNewCountryForm();
                              setIsCountrySheetOpen(false);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            onClick={async () => {
                              if (!validateNewCountry()) {
                                return;
                              }
                              try {
                                setIsCreatingCountry(true);
                                const created = await createCountry({
                                  name: newCountryName.trim(),
                                  code: newCountryCode.trim(),
                                  currency: newCountryCurrency.trim(),
                                });
                                setCountries((prev) => [...prev, created]);
                                handleSelectCountry(created);
                                resetNewCountryForm();
                                setIsCountrySheetOpen(false);
                              } catch (err) {
                                toast.error("We couldn't add this country.", {
                                  description:
                                    err instanceof Error
                                      ? err.message
                                      : "Please try again in a moment.",
                                });
                              } finally {
                                setIsCreatingCountry(false);
                              }
                            }}
                          >
                            {isCreatingCountry ? "Creating..." : "Create country"}
                          </Button>
                        </div>
                      </SheetFooter>
                    </SheetContent>
                  </Sheet>
                </div>

                {/* Currency display */}
                {selectedCountry && (
                  <div className="text-[12px] text-muted-foreground bg-muted/30 rounded px-2 py-1.5">
                    Currency:{" "}
                    <span className="font-semibold text-foreground">
                      {selectedCountry.currency}
                    </span>
                  </div>
                )}
                {countriesError && (
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-[12px] text-destructive">{countriesError}</p>
                    <Button size="sm" variant="outline" onClick={() => loadCountries()}>
                      Retry
                    </Button>
                  </div>
                )}
              </div>
            )}
            {errors.countryId && (
              <p className="text-[11.5px] text-destructive">{errors.countryId.message}</p>
            )}
          </div>

          {/* Location */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label
              htmlFor="depot-location"
              className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
            >
              Location
            </label>
            <Input
              autoComplete="off"
              id="depot-location"
              placeholder="e.g. London Central Yard"
              className="h-9.5 text-[13.5px]"
              {...register("location")}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <label
              htmlFor="depot-description"
              className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
            >
              Description
            </label>
            <Textarea
              autoComplete="off"
              id="depot-description"
              placeholder="e.g. Main distribution center for UK operations"
              className="min-h-15 text-[13.5px]"
              {...register("description")}
            />
          </div>

          {/* Status */}
          <div className="flex flex-col gap-2 px-6 py-3">
            <p
              id={statusLabelId}
              className="text-[12px] font-bold tracking-[0.12px] text-muted-foreground"
            >
              Status <span className="text-destructive">*</span>
            </p>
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
                        htmlFor={`create-depot-status-${option.value}`}
                        className="cursor-pointer"
                      >
                        <RadioGroupItem
                          value={option.value}
                          id={`create-depot-status-${option.value}`}
                          className="sr-only"
                        />
                        <Badge
                          role="radio"
                          aria-checked={field.value === option.value}
                          variant={
                            field.value === option.value
                              ? STATUS_BADGE_VARIANT[option.value]
                              : "ghost"
                          }
                          className={cn(
                            "text-sm",
                            field.value === option.value
                              ? "font-semibold"
                              : "text-muted-foreground",
                          )}
                          onClick={() => field.onChange(option.value)}
                        >
                          {option.label}
                        </Badge>
                      </label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between border-t border-border px-6 py-3">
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
                    Are you sure you want to cancel? All entered data will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={() => router.push("/depots")}>
                    Discard
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting && <Loader2 size={14} className="animate-spin" />}
              Create Depot
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
