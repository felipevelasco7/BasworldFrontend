"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import type { Depot, DepotFilterOptions } from "@/lib/types/depot";
import { Button } from "@/components/ui/button";
import { EditDepotForm } from "./edit-depot-form";

interface DepotDetailsCardProps {
  depot: Depot;
  filterOptions: DepotFilterOptions;
  countryName: string;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
}

function formatDate(date: string | number) {
  if (!date) return "-";
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(dateObj);
  } catch {
    return "Invalid date";
  }
}

export function DepotDetailsCard({
  depot,
  filterOptions,
  countryName,
  onUpdated,
  onEditingChange,
}: DepotDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(false);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  function handleSaved() {
    setEditing(false);
    onUpdated?.();
  }

  if (isEditing) {
    return (
      <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <p className="mb-2 text-sm font-semibold text-muted-foreground">Depot details</p>
        <EditDepotForm
          depot={depot}
          filterOptions={filterOptions}
          countryName={countryName}
          onSaved={handleSaved}
          onCancel={() => setEditing(false)}
        />
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Depot details</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{depot.name}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {depot.status}
          </span>
          <Button
            className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            onClick={() => setEditing(true)}
          >
            <Pencil size={10} />
            Edit
          </Button>
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Country</p>
          <p className="col-span-2 text-sm text-foreground">{countryName}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <p className="col-span-2 text-sm text-foreground">
            {depot.description || "No description"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Address</p>
          <p className="col-span-2 text-sm text-foreground">{depot.address || "No address"}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Created at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(depot.createdAt)}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3">
          <p className="text-sm font-semibold text-muted-foreground">Updated at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(depot.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
