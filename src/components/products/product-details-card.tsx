"use client";

import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";

import type { Product, FilterOptions } from "@/lib/types/product";
import { PRODUCT_TYPE_REVERSE_MAP } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import { EditProductForm } from "./edit-product-form";
import { DeleteProductAction } from "@/components/shared/delete-product-action";

interface ProductDetailsCardProps {
  product: Product;
  filterOptions: FilterOptions;
  onUpdated?: () => void;
  onEditingChange?: (isEditing: boolean) => void;
  onDeleted?: () => void;
  initialEditMode?: boolean; 
}

function formatDate(date: string | number) {
  if (!date) return "-";
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat("es-ES", {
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
  onDeleted,
  initialEditMode = false, 
}: ProductDetailsCardProps) {
  const [isEditing, setIsEditing] = useState(initialEditMode);

  // Sync initialEditMode prop changes with state
  useEffect(() => {
    setIsEditing(initialEditMode);
  }, [initialEditMode]);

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
        <p className="mb-2 text-sm font-semibold text-muted-foreground">Product details</p>
        <EditProductForm
          product={product}
          filterOptions={filterOptions}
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
          <p className="text-sm font-semibold text-muted-foreground">Product details</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{product.name}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {product.status}
          </span>
          <Button
            className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            onClick={() => setEditing(true)}
          >
            <Pencil size={10} />
            Edit
          </Button>
          <DeleteProductAction
            productName={product.name}
            onConfirm={async () => {
              onDeleted?.();
            }}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <p className="col-span-2 text-sm text-foreground">
            {product.description || "No description"}
          </p>
        </div>

        {/* Category */}
        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Category</p>
          <p className="col-span-2 text-sm text-foreground">
            {product.categoryName ?? "No category"}
          </p>
        </div>

        {/* Subcategory */}
        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Subcategory</p>
          <p className="col-span-2 text-sm text-foreground">
            {product.subcategoryName ?? "No subcategory"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Product type</p>
          <p className="col-span-2 text-sm text-foreground">
            {PRODUCT_TYPE_REVERSE_MAP[product.productType] ?? product.productType ?? "No type"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 border-b border-border py-3">
          <p className="text-sm font-semibold text-muted-foreground">Created at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(product.createdAt)}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3">
          <p className="text-sm font-semibold text-muted-foreground">Updated at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(product.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}