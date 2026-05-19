"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import type { Depot } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { Button } from "@/components/ui/button";
import { EditDepotForm } from "./edit-depot-form";

interface DepotDetailsCardProps {
  depot: Depot;
  country: Country;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  initialEditing?: boolean;
}

function formatDate(date: string | number) {
  if (!date) return "-";
  try {
    const dateObj = new Date(date);
    if (Number.isNaN(dateObj.getTime())) return "Invalid date";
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
  country,
  onUpdated,
  onEditingChange,
  initialEditing = false,
}: Readonly<DepotDetailsCardProps>) {
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [currentDepot, setCurrentDepot] = useState(depot);

  useEffect(() => {
    setCurrentDepot(depot);
  }, [depot]);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  if (isEditing) {
    return (
      <section className="mx-auto w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-sm">
        <p className="mb-2 text-sm font-semibold text-muted-foreground">Depot details</p>
        <EditDepotForm
          depot={currentDepot}
          country={country}
          onSaved={(updatedDepot) => {
            setCurrentDepot((prev) => ({
              ...prev,
              ...updatedDepot,
            }));
            setEditing(false);
            onUpdated?.();
          }}
          onCancel={() => setEditing(false)}
        />
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Depot details</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{currentDepot.name}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {currentDepot.status}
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
          <div className="col-span-2 flex flex-col gap-1.5">
            <p className="text-sm text-foreground">{country.name}</p>
            <div className="text-[12px] text-muted-foreground bg-muted/30 rounded px-2 py-1">
              Currency: <span className="font-semibold text-foreground">{country.currency}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <p className="col-span-2 text-sm text-foreground">
            {currentDepot.description || "No description"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Location</p>
          <p className="col-span-2 text-sm text-foreground">
            {currentDepot.location || "No location"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Created at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(currentDepot.createdAt)}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3">
          <p className="text-sm font-semibold text-muted-foreground">Updated at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(currentDepot.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
