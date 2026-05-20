"use client";

import { useState } from "react";
import type { Product, ProductStatus, FilterOptions } from "@/lib/types/product";
import { PRODUCT_TYPE_REVERSE_MAP, PRODUCT_STATUS_LABELS } from "@/lib/types/product";
import { Badge } from "@/components/ui/badge";
import { DetailsCard, DetailsCardRow } from "@/components/shared/details-card";
import { EditProductForm } from "./edit-product-form";

interface ProductDetailsCardProps {
  product: Product;
  filterOptions: FilterOptions;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  onClose?: () => void;
  initialEditing?: boolean;
}

const STATUS_BADGE_VARIANT: Record<
  ProductStatus,
  "default" | "secondary" | "destructive" | "outline" | undefined
> = {
  ACTIVE: "secondary",
  DRAFT: "outline",
  ARCHIVED: "outline",
};

const STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
  ACTIVE: "",
  DRAFT: "border-none bg-status-draft-subtle text-status-draft",
  ARCHIVED: "",
};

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

export function ProductDetailsCard({
  product,
  filterOptions,
  onUpdated,
  onEditingChange,
  onClose,
  initialEditing = false,
}: ProductDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditing);

  function setEditing(value: boolean) {
    setIsEditing(value);
    onEditingChange?.(value);
  }

  if (isEditing) {
    return (
      <EditProductForm
        product={product}
        filterOptions={filterOptions}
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
      title={product.name}
      badge={
        <Badge
          variant={STATUS_BADGE_VARIANT[product.status]}
          className={STATUS_BADGE_CLASSES[product.status]}
        >
          {PRODUCT_STATUS_LABELS[product.status]}
        </Badge>
      }
      onEdit={() => setEditing(true)}
      onClose={onClose}
    >
      <DetailsCardRow label="Description">{product.description || "—"}</DetailsCardRow>
      <DetailsCardRow label="Category">{product.categoryName ?? "—"}</DetailsCardRow>
      <DetailsCardRow label="Subcategory">{product.subcategoryName ?? "—"}</DetailsCardRow>
      <DetailsCardRow label="Product type">
        {PRODUCT_TYPE_REVERSE_MAP[product.productType] ?? product.productType ?? "—"}
      </DetailsCardRow>
      <DetailsCardRow label="Created at">{formatDate(product.createdAt)}</DetailsCardRow>
      <DetailsCardRow label="Updated at" last>
        {formatDate(product.updatedAt)}
      </DetailsCardRow>
    </DetailsCard>
  );
}
