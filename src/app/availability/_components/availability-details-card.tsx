"use client";

import { useState } from "react";
import type { ProductAvailability } from "@/lib/types/product";
import { PRODUCT_STATUS_LABELS, OFFERING_MODE_LABELS } from "@/lib/types/product";
import { Badge } from "@/components/ui/badge";
import { EntityCard, EntityCardRow } from "@/components/shared/entity-card";
import { EditAvailabilityForm } from "./edit-availability-form";

interface AvailabilityDetailsCardProps {
  availability: ProductAvailability;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  onClose?: () => void;
  initialEditing?: boolean;
}

export function AvailabilityDetailsCard({
  availability,
  onUpdated,
  onEditingChange,
  onClose,
  initialEditing = false,
}: AvailabilityDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  if (isEditing) {
    return (
      <EditAvailabilityForm
        availability={availability}
        onSaved={() => {
          setEditing(false);
          onUpdated?.();
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <EntityCard
      mode="view"
      title={availability.productName}
      badge={
        <Badge
          variant={availability.available ? "secondary" : "outline"}
          className={
            availability.available ? "" : "border-none bg-status-draft-subtle text-status-draft"
          }
        >
          {availability.available ? "Available" : "Unavailable"}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <EntityCardRow label="Product status">
        {PRODUCT_STATUS_LABELS[availability.productStatus]}
      </EntityCardRow>
      <EntityCardRow label="Offering mode">
        {OFFERING_MODE_LABELS[availability.offeringMode]}
      </EntityCardRow>
      <EntityCardRow label="Depot location">{availability.depotLocation || "—"}</EntityCardRow>
      <EntityCardRow label="Depot">{availability.depotName}</EntityCardRow>
      <EntityCardRow label="Stock quantity">{availability.stockQuantity}</EntityCardRow>
      <EntityCardRow label="Cost">{availability.cost}</EntityCardRow>
      <EntityCardRow label="Price" last>
        {availability.price}
      </EntityCardRow>
    </EntityCard>
  );
}
