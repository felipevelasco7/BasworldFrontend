"use client";

import { useEffect, useState } from "react";
import type { Depot } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { DEPOT_STATUS_CONFIG } from "@/lib/types/depot";
import { Badge } from "@/components/ui/badge";
import { DetailsCard, DetailsCardRow } from "@/components/shared/details-card";
import { EditDepotForm } from "./edit-depot-form";

interface DepotDetailsCardProps {
  depot: Depot;
  country: Country;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  onClose?: () => void;
  initialEditing?: boolean;
}

function formatDate(date: string | number) {
  if (!date) return "—";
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
  onClose,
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
      <EditDepotForm
        depot={currentDepot}
        country={country}
        onSaved={(updatedDepot) => {
          setCurrentDepot((prev) => ({ ...prev, ...updatedDepot }));
          setEditing(false);
          onUpdated?.();
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const statusConfig = DEPOT_STATUS_CONFIG[currentDepot.status] ?? {};

  return (
    <DetailsCard
      title={currentDepot.name}
      badge={
        <Badge variant={statusConfig.variant} className={statusConfig.className}>
          {currentDepot.status}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <DetailsCardRow label="Country">
        <div className="flex flex-col items-end gap-1">
          <span>{country.name}</span>
          <span className="text-[12px] text-muted-foreground">{country.currency}</span>
        </div>
      </DetailsCardRow>
      <DetailsCardRow label="Description">{currentDepot.description || "—"}</DetailsCardRow>
      <DetailsCardRow label="Location">{currentDepot.location || "—"}</DetailsCardRow>
      <DetailsCardRow label="Created at">{formatDate(currentDepot.createdAt)}</DetailsCardRow>
      <DetailsCardRow label="Updated at" last>
        {formatDate(currentDepot.updatedAt)}
      </DetailsCardRow>
    </DetailsCard>
  );
}
