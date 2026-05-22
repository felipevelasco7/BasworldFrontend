"use client";

import { useEffect, useState } from "react";
import type { Depot } from "@/lib/types/depot";
import type { Country } from "@/lib/types/country";
import { DEPOT_STATUS_CONFIG, DEPOT_STATUS_LABELS } from "@/lib/types/depot";
import { Badge } from "@/components/ui/badge";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { EditDepotForm } from "./edit-depot-form";

interface DepotDetailsCardProps {
  depot: Depot;
  country: Country;
  onUpdated?: (updated: Depot) => void;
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
          setCurrentDepot(updatedDepot);
          setEditing(false);
          onUpdated?.(updatedDepot);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  const statusConfig = DEPOT_STATUS_CONFIG[currentDepot.status] ?? {};

  return (
    <EntityCard
      mode="view"
      title={currentDepot.name}
      badge={
        <Badge variant={statusConfig.variant} className={statusConfig.className}>
          {DEPOT_STATUS_LABELS[currentDepot.status]}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <EntityCardRow label="Country">
        <div className="flex flex-col items-end gap-1">
          <span>{country.name}</span>
          <span className="text-[12px] text-muted-foreground">{country.currency}</span>
        </div>
      </EntityCardRow>
      <EntityCardRow label="Description">{currentDepot.description || "—"}</EntityCardRow>
      <EntityCardRow label="Location">{currentDepot.location || "—"}</EntityCardRow>
      <EntityCardRow label="Created at">{formatDate(currentDepot.createdAt)}</EntityCardRow>
      <EntityCardRow label="Updated at" last>
        {formatDate(currentDepot.updatedAt)}
      </EntityCardRow>
    </EntityCard>
  );
}
