"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { DeleteDepotAction } from "@/components/shared/delete-depot-action";
import { DepotDetailsCard } from "@/components/depots/depot-details-card";
import type { Depot, Country, DepotFilterOptions, DepotStatus } from "@/lib/types/depot";
import { getAllDepots, deleteDepot, getDepotById } from "@/lib/api/depots";
import { DEPOT_STATUS_CONFIG } from "@/lib/types/depot";
import { Badge } from "@/components/ui/badge";

export default function DepotsPage() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [expandedCountries, setExpandedCountries] = useState<Set<number>>(new Set());
  const [selectedDepot, setSelectedDepot] = useState<Depot | null>(null);
  const [selectedCountryName, setSelectedCountryName] = useState<string>("");
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isDepotEditing, setIsDepotEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const filterOptions: DepotFilterOptions = {
    statuses: ["ACTIVE", "INACTIVE"],
  };

  useEffect(() => {
    loadDepots();
  }, []);

  async function loadDepots() {
    try {
      setIsLoading(true);
      const data = await getAllDepots();
      setCountries(data);
    } catch (error) {
      toast.error("Failed to load depots", {
        description: error instanceof Error ? error.message : "Something went wrong.",
      });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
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

  const handleDepotClick = async (depot: Depot, countryName: string) => {
    try {
      setIsLoadingDetails(true);
      const fullDepot = await getDepotById(String(depot.id));
      setSelectedDepot(fullDepot);
      setSelectedCountryName(countryName);
    } catch (error) {
      toast.error("Failed to load depot details");
      console.error(error);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  async function handleDeleteDepot(id: number) {
    try {
      await deleteDepot(String(id));
      setCountries((prev) =>
        prev
          .map((country) => ({
            ...country,
            depots: country.depots.filter((depot) => depot.id !== id),
          }))
          .filter((country) => country.depots.length > 0),
      );
      toast.success("Depot deleted");
      setSelectedDepot(null);
    } catch (error) {
      toast.error("Failed to delete depot", {
        description: error instanceof Error ? error.message : "Something went wrong.",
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
        <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
          <Link href="/depots/create">
            <Plus size={14} strokeWidth={2.5} />
            Create Depot
          </Link>
        </Button>
      </div>

      {/* Country groups with collapsible depots */}
      <div className="space-y-3">
        {countries.length === 0 ? (
          <div className="rounded-lg border border-border bg-muted/20 p-6 text-center text-muted-foreground">
            No depots yet. Create one to get started.
          </div>
        ) : (
          countries.map((country) => {
            const isExpanded = expandedCountries.has(country.id);
            const depotCount = country.depots.length;

            return (
              <div
                key={country.id}
                className="rounded-lg border border-border bg-card shadow-sm overflow-hidden"
              >
                {/* Country header — clickable to toggle depots */}
                <button
                  onClick={() => toggleCountryExpand(country.id)}
                  className="w-full flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex items-center gap-3 flex-1 text-left">
                    <ChevronDown
                      size={18}
                      className={`text-muted-foreground transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">{country.name}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {depotCount} {depotCount === 1 ? "depot" : "depots"}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {depotCount}
                  </Badge>
                </button>

                {/* Depots list — visible when country is expanded */}
                {isExpanded && (
                  <div className="border-t border-border divide-y divide-border bg-muted/20">
                    {country.depots.map((depot) => (
                      <div
                        key={depot.id}
                        className="group px-4 py-3 hover:bg-muted/40 transition-colors flex items-center justify-between gap-4 cursor-pointer"
                        onClick={() => handleDepotClick(depot, country.name)}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {depot.name}
                          </p>
                          {depot.description && (
                            <p className="text-xs text-muted-foreground mt-0.5 truncate">
                              {depot.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Badge
                            variant={DEPOT_STATUS_CONFIG[depot.status].variant}
                            className={DEPOT_STATUS_CONFIG[depot.status].className}
                          >
                            {depot.status}
                          </Badge>
                          <DeleteDepotAction
                            depotName={depot.name}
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

      {/* Details modal — visible when a depot is selected */}
      {selectedDepot && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isDepotEditing) setSelectedDepot(null);
          }}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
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
                    filterOptions={filterOptions}
                    countryName={selectedCountryName}
                    onEditingChange={setIsDepotEditing}
                    onUpdated={() => {
                      loadDepots();
                      getDepotById(String(selectedDepot.id))
                        .then((updated) => setSelectedDepot(updated))
                        .catch(console.error);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
