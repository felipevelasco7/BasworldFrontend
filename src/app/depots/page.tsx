"use client";
import { useState, useEffect } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Plus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { DepotForm } from "@/app/depots/_components/depot-form";
import { CountryForm } from "@/app/depots/_components/country-form";
import type { Depot } from "@/lib/types/depot";
import { getAllDepots, deleteDepot, getDepotById } from "@/lib/api/depots";
import { DEPOT_STATUS_CONFIG } from "@/lib/types/depot";
import { Badge } from "@/components/ui/badge";
import type { Country } from "@/lib/types/country";
import { deleteCountry, getCountries } from "@/lib/api/countries";
import { PageHeader } from "@/components/shared/page-header";

export default function DepotsPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [depots, setDepots] = useState<Depot[]>([]);
  const [selected, setSelected] = useState<{
    depot: Depot;
    country: Country;
    editMode: boolean;
  } | null>(null);
  const [isDepotEditing, setIsDepotEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<{
    country: Country;
    mode: "view" | "edit";
  } | null>(null);
  const [showCreateCountry, setShowCreateCountry] = useState(false);
  const [showCreateDepot, setShowCreateDepot] = useState(false);

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    try {
      setIsLoading(true);
      const [countryData, depotData] = await Promise.all([getCountries(), getAllDepots()]);
      setCountries(countryData);
      setDepots(depotData);
    } catch (error) {
      toast.error("We couldn't load depots.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  const groupedCountries = countries
    .map((country) => ({
      ...country,
      depots: depots.filter((depot) => depot.countryId === country.id),
    }))
    .filter((country) => country.depots.length >= 0);

  async function openDepot(depot: Depot, country: Country, editMode: boolean) {
    try {
      setIsDepotEditing(editMode);
      const fullDepot = await getDepotById(String(depot.id));
      setSelected({ depot: fullDepot, country, editMode });
    } catch (error) {
      toast.error("We couldn't load this depot. Please try again.");
      console.error(error);
    }
  }

  async function handleDeleteDepot(id: number) {
    try {
      await deleteDepot(String(id));
      setDepots((prev) => prev.filter((depot) => depot.id !== id));
      toast.success("Depot deleted");
      setSelected(null);
    } catch (error) {
      toast.error("We couldn't delete the depot.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
    }
  }

  async function handleDeleteCountry(countryId: number) {
    try {
      await deleteCountry(String(countryId));
      setCountries((prev) => prev.filter((country) => country.id !== countryId));
      setDepots((prev) => prev.filter((depot) => depot.countryId !== countryId));

      if (selected?.country.id === countryId || selected?.depot.countryId === countryId) {
        setSelected(null);
        setIsDepotEditing(false);
      }

      toast.success("Country deleted");
    } catch (error) {
      toast.error("We couldn't delete the country.", {
        description: error instanceof Error ? error.message : "Please try again in a moment.",
      });
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8 text-muted-foreground">
        Loading depots...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Depots"
        description="Organize depots by country. Configure availability and pricing for each location."
        actions={
          <>
            <Button
              type="button"
              className="h-7.75 cursor-pointer gap-1.5 px-3 text-[13px] font-bold"
              onClick={() => setShowCreateCountry(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              Add country
            </Button>
            <Button
              className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
              onClick={() => setShowCreateDepot(true)}
            >
              <Plus size={14} strokeWidth={2.5} />
              Create Depot
            </Button>
          </>
        }
      />

      {/* Country groups with collapsible depots */}
      <div className="space-y-3">
        {groupedCountries.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/20 p-6 text-center text-muted-foreground">
            No depots yet. Create one to get started.
          </div>
        ) : (
          groupedCountries.map((country) => {
            const depotCount = country.depots.length;

            return (
              <Collapsible
                key={country.id}
                className="rounded-lg border border-border bg-card shadow-sm overflow-hidden"
              >
                {/* Country header — clickable to toggle depots */}
                <div className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
                  <CollapsibleTrigger className="group flex flex-1 items-center gap-3 text-left">
                    <ChevronDown
                      size={18}
                      className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">{country.name}</h3>
                        <Badge variant="secondary">Active</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {depotCount} {depotCount === 1 ? "depot" : "depots"}
                      </p>
                    </div>
                  </CollapsibleTrigger>

                  <div className="flex items-center gap-2">
                    <DatatableActions
                      itemName={country.name}
                      onView={() => setSelectedCountry({ country, mode: "view" })}
                      onEdit={() => setSelectedCountry({ country, mode: "edit" })}
                      onConfirm={() => handleDeleteCountry(country.id)}
                    />
                  </div>
                </div>

                {/* Depots list — visible when country is expanded */}
                <CollapsibleContent>
                  <div className="border-t border-border divide-y divide-border">
                    {country.depots.map((depot) => {
                      const badgeConfig = DEPOT_STATUS_CONFIG[depot.status] ?? {
                        variant: "outline" as const,
                        className: "",
                      };
                      return (
                        <div
                          key={depot.id}
                          className="group flex w-full items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-4">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-foreground truncate">
                                {depot.name}
                              </p>
                            </div>

                            <Badge variant={badgeConfig.variant} className={badgeConfig.className}>
                              {depot.status === "ACTIVE" ? "Active" : "Inactive"}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <DatatableActions
                              itemName={depot.name}
                              onView={() => openDepot(depot, country, false)}
                              onEdit={() => openDepot(depot, country, true)}
                              onConfirm={() => handleDeleteDepot(depot.id)}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            );
          })
        )}
      </div>

      {selectedCountry && (
        <CountryForm
          mode={selectedCountry.mode}
          country={selectedCountry.country}
          onUpdated={(updated) => {
            setCountries((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            if (selected?.country.id === updated.id) {
              setSelected((prev) => prev && { ...prev, country: updated });
            }
            setSelectedCountry((prev) => prev && { ...prev, country: updated });
          }}
          onClose={() => setSelectedCountry(null)}
        />
      )}

      {showCreateCountry && (
        <CountryForm
          mode="create"
          onCreated={(country) => setCountries((prev) => [...prev, country])}
          onClose={() => setShowCreateCountry(false)}
        />
      )}

      {showCreateDepot && (
        <DepotForm
          mode="create"
          countries={countries}
          onCreated={(depot) => setDepots((prev) => [...prev, depot])}
          onClose={() => setShowCreateDepot(false)}
        />
      )}

      {/* Details modal — visible when a depot is selected */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isDepotEditing) setSelected(null);
          }}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
              <DepotForm
                mode={selected.editMode ? "edit" : "view"}
                depot={selected.depot}
                country={selected.country}
                onEditingChange={setIsDepotEditing}
                onClose={() => setSelected(null)}
                onUpdated={(updated) => {
                  setSelected((prev) => prev && { ...prev, depot: updated });
                  setDepots((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                  getDepotById(String(updated.id))
                    .then((fresh) => {
                      setSelected((prev) => prev && { ...prev, depot: fresh });
                      setDepots((prev) => prev.map((d) => (d.id === fresh.id ? fresh : d)));
                    })
                    .catch(console.error);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
