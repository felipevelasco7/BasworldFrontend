"use client";

import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Check, Plus } from "lucide-react";
import { toast } from "sonner";
import { createDepot } from "@/lib/api/depots";
import { getCountries } from "@/lib/api/countries";
import type { DepotStatus } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioOptionGroup, type RadioOption } from "@/components/shared/radio-option-group";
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
import { CountryForm } from "@/app/depots/_components/country-form";

type FormValues = {
  name: string;
  countryId: number | null;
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

export function CreateDepotForm() {
  const router = useRouter();
  const countryLabelId = "create-depot-country-label";
  const statusLabelId = "create-depot-status-label";
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const countryNames = useMemo(() => countries.map((country) => country.name), [countries]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [showCreateCountry, setShowCreateCountry] = useState(false);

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
    <>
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
              {errors.name && (
                <p className="text-[11.5px] text-destructive">{errors.name.message}</p>
              )}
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

                    <Button
                      type="button"
                      variant="outline"
                      className="gap-1.5 shrink-0"
                      onClick={() => setShowCreateCountry(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add country
                    </Button>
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
                  <RadioOptionGroup
                    options={STATUS_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    idPrefix="create-depot-status"
                  />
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

      {showCreateCountry && (
        <CountryForm
          mode="create"
          onCreated={(country) => {
            setCountries((prev) => [...prev, country]);
            handleSelectCountry(country);
          }}
          onClose={() => setShowCreateCountry(false)}
        />
      )}
    </>
  );
}
