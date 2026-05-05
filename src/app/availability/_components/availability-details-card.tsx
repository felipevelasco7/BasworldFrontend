"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { PenLine, X } from "lucide-react";

import type { ProductAvailability, OfferingMode, ProductStatus } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EditAvailabilityForm } from "./edit-availability-form";

const OFFERING_MODE_LABELS: Record<OfferingMode, string> = {
  MANDATORY: "Mandatory",
  OPT_IN: "Opt-in",
  OPT_OUT: "Opt-out",
};

const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  ACTIVE: "Active",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

interface AvailabilityDetailsCardProps {
  availability: ProductAvailability;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  onClose?: () => void;
  initialEditing?: boolean;
}

type FieldRow = {
  label: string;
  value: ReactNode;
};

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

  function handleSaved() {
    setEditing(false);
    onUpdated?.();
  }

  const fields: FieldRow[] = [
    { label: "Product status", value: PRODUCT_STATUS_LABELS[availability.productStatus] },
    { label: "Offering mode", value: OFFERING_MODE_LABELS[availability.offeringMode] },
    { label: "Depot location", value: availability.depotLocation || "—" },
    { label: "Depot", value: availability.depotName },
    { label: "Stock quantity", value: availability.stockQuantity },
    { label: "Cost", value: availability.cost },
    { label: "Price", value: availability.price},
  ];

  if (isEditing) {
    return (
      <Card>
        <CardContent className="p-6">
          <EditAvailabilityForm
            availability={availability}
            onSaved={handleSaved}
            onCancel={() => setEditing(false)}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <h2 className="text-[15px] font-semibold text-foreground">{availability.productName}</h2>
          <Badge
            variant={availability.available ? "secondary" : "outline"}
            className={
              availability.available
                ? ""
                : "border-none bg-status-draft-subtle text-status-draft"
            }
          >
            {availability.available ? "Available" : "Unavailable"}
          </Badge>
        </div>
        <div>
          <Button size="icon" variant="ghost" onClick={() => setEditing(true)}>
            <PenLine />
          </Button>
          {onClose && !isEditing && (
            <Button size="icon" variant="ghost" onClick={onClose}>
              <X />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-6 py-2">
        {fields.map(({ label, value }, i) => (
          <div
            key={label}
            className={`flex items-center justify-between py-3 ${i < fields.length - 1 ? "border-b border-border" : ""}`}
          >
            <p className="text-[13px] font-bold text-foreground">{label}</p>
            <p className="text-[13px] text-foreground">{value}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
