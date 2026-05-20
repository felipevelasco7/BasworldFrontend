"use client";

import { useState } from "react";
import type { ProductAvailability } from "@/lib/types/product";
import { PRODUCT_STATUS_LABELS, OFFERING_MODE_LABELS } from "@/lib/types/product";
import { Badge } from "@/components/ui/badge";
import { DetailsCard, DetailsCardRow } from "@/components/shared/details-card";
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
    <DetailsCard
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
      <DetailsCardRow label="Product status">
        {PRODUCT_STATUS_LABELS[availability.productStatus]}
      </DetailsCardRow>
      <DetailsCardRow label="Offering mode">
        {OFFERING_MODE_LABELS[availability.offeringMode]}
      </DetailsCardRow>
      <DetailsCardRow label="Depot location">{availability.depotLocation || "—"}</DetailsCardRow>
      <DetailsCardRow label="Depot">{availability.depotName}</DetailsCardRow>
      <DetailsCardRow label="Stock quantity">{availability.stockQuantity}</DetailsCardRow>
      <DetailsCardRow label="Cost">{availability.cost}</DetailsCardRow>
      <DetailsCardRow label="Price" last>
        {availability.price}
      </DetailsCardRow>
    </DetailsCard>
  );
}
