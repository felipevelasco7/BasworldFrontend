"use client";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { DepotDetailsCard } from "@/components/depots/depot-details-card";
import { EditCountrySheet } from "@/components/shared/edit-country-sheet";
import type { Depot } from "@/lib/types/depot";
import { getAllDepots, deleteDepot, getDepotById } from "@/lib/api/depots";
import { DEPOT_STATUS_CONFIG } from "@/lib/types/depot";
import { Badge } from "@/components/ui/badge";
import type { Country } from "@/lib/types/country";
import { deleteCountry, getCountries } from "@/lib/api/countries";
import { CreateCountrySheet } from "@/components/shared/create-country-sheet";

export default function DepotsPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [depots, setDepots] = useState<Depot[]>([]);
  const [expandedCountries, setExpandedCountries] = useState<Set<number>>(new Set());
  const [selectedDepot, setSelectedDepot] = useState<Depot | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [openInEditMode, setOpenInEditMode] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isDepotEditing, setIsDepotEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingCountry, setEditingCountry] = useState<Country | null>(null);

  useEffect(() => {
    loadData();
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

  const groupedCountries = useMemo(
    () =>
      countries
        .map((country) => ({
          ...country,
          depots: depots.filter((depot) => depot.countryId === country.id),
        }))
        .filter((country) => country.depots.length > 0),
    [countries, depots],
  );

  function getDepotBadgeConfig(status: Depot["status"]) {
    return DEPOT_STATUS_CONFIG[status] ?? { variant: "outline" as const, className: "" };
  }

  function toggleCountryExpand(countryId: number) {
    const newExpanded = new Set(expandedCountries);
    if (newExpanded.has(countryId)) {
      newExpanded.delete(countryId);
    } else {
      newExpanded.add(countryId);
    }
    setExpandedCountries(newExpanded);
  }

  async function openDepot(depot: Depot, country: Country, editMode: boolean) {
    try {
      setIsLoadingDetails(true);
      setOpenInEditMode(editMode);
      setIsDepotEditing(editMode);
      const fullDepot = await getDepotById(String(depot.id));
      setSelectedDepot(fullDepot);
      setSelectedCountry(country);
    } catch (error) {
      toast.error("We couldn't load this depot. Please try again.");
      console.error(error);
    } finally {
      setIsLoadingDetails(false);
    }
  }

  async function handleDeleteDepot(id: number) {
    try {
      await deleteDepot(String(id));
      setDepots((prev) => prev.filter((depot) => depot.id !== id));
      toast.success("Depot deleted");
      setSelectedDepot(null);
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
      setExpandedCountries((prev) => {
        const next = new Set(prev);
        next.delete(countryId);
        return next;
      });

      if (selectedCountry?.id === countryId || selectedDepot?.countryId === countryId) {
        setSelectedCountry(null);
        setSelectedDepot(null);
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
      {/* Page header */}
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Depots</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Organize depots by country. Configure availability and pricing for each location.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CreateCountrySheet
            triggerLabel="Add country"
            triggerClassName="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            onCountryCreated={(country) => {
              setCountries((prev) => [...prev, country]);
            }}
          />
          <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
            <Link href="/depots/create">
              <Plus size={14} strokeWidth={2.5} />
              Create Depot
            </Link>
          </Button>
        </div>
      </div>

      {/* Country groups with collapsible depots */}
      <div className="space-y-3">
        {groupedCountries.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/20 p-6 text-center text-muted-foreground">
            No depots yet. Create one to get started.
          </div>
        ) : (
          groupedCountries.map((country) => {
            const isExpanded = expandedCountries.has(country.id);
            const depots = country.depots ?? [];
            const depotCount = depots.length;

            return (
              <div
                key={country.id}
                className="rounded-lg border border-border bg-card shadow-sm overflow-hidden"
              >
                {/* Country header — clickable to toggle depots */}
                <div className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
                  <button
                    type="button"
                    onClick={() => toggleCountryExpand(country.id)}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <ChevronDown
                      size={18}
                      className={`text-muted-foreground transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{country.name}</h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {depotCount} {depotCount === 1 ? "depot" : "depots"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {depotCount}
                    </Badge>
                    <DatatableActions
                      itemName={country.name}
                      description={`This will also delete ${depotCount} ${depotCount === 1 ? "depot" : "depots"} in this country and cannot be undone.`}
                      onEdit={() => setEditingCountry(country)}
                      onConfirm={() => handleDeleteCountry(country.id)}
                    />
                  </div>
                </div>

                {/* Depots list — visible when country is expanded */}
                {isExpanded && (
                  <div className="border-t border-border divide-y divide-border bg-muted/20">
                    {depots.map((depot) => (
                      <div
                        key={depot.id}
                        className="group flex w-full items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-foreground truncate">
                              {depot.name}
                            </p>
                            {depot.description && (
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {depot.description}
                              </p>
                            )}
                          </div>

                          <Badge
                            variant={getDepotBadgeConfig(depot.status).variant}
                            className={getDepotBadgeConfig(depot.status).className}
                          >
                            {depot.status}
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
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Country edit sheet — controlled, opened via DatatableActions onEdit */}
      {editingCountry && (
        <EditCountrySheet
          country={editingCountry}
          open={true}
          onOpenChange={(open) => {
            if (!open) setEditingCountry(null);
          }}
          onCountryUpdated={(updatedCountry) => {
            setCountries((prev) =>
              prev.map((item) => (item.id === updatedCountry.id ? updatedCountry : item)),
            );
            if (selectedCountry?.id === updatedCountry.id) {
              setSelectedCountry(updatedCountry);
            }
            setEditingCountry(null);
          }}
        />
      )}

      {/* Details modal — visible when a depot is selected */}
      {selectedDepot && (
        <dialog
          open
          className="fixed inset-0 z-50 m-0 flex min-h-screen min-w-full items-center justify-center border-0 bg-black/50 p-4"
          aria-label="Depot details"
          onCancel={(e) => {
            e.preventDefault();
            if (!isDepotEditing) setSelectedDepot(null);
          }}
        >
          {!isDepotEditing && (
            <button
              type="button"
              aria-label="Close details"
              className="absolute inset-0"
              onClick={() => setSelectedDepot(null)}
            />
          )}
          <div className="relative z-10 flex w-full justify-center">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto">
              {isLoadingDetails ? (
                <div className="text-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setSelectedDepot(null)}
                    className={`absolute top-2 right-2 rounded-full bg-muted p-1 text-muted-foreground hover:bg-muted/80 ${
                      isDepotEditing ? "hidden" : ""
                    }`}
                    aria-label="Close details"
                  >
                    <X size={20} />
                  </button>
                  <DepotDetailsCard
                    depot={selectedDepot}
                    country={selectedCountry!}
                    initialEditing={openInEditMode}
                    onEditingChange={setIsDepotEditing}
                    onUpdated={() => {
                      loadData();
                      getDepotById(String(selectedDepot.id))
                        .then((updated) => setSelectedDepot(updated))
                        .catch(console.error);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
