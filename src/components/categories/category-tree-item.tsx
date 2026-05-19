"use client";

import { useState } from "react";
import type { Category, Subcategory } from "@/lib/types";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { DatatableActions } from "@/components/shared/datatable-actions";

interface CategoryTreeItemProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => Promise<void>;
  onToggleActive: (id: number, isActive: boolean) => void;
  onDeleteSubcategory: (categoryId: number, subcategoryId: number) => Promise<void>;
  onCreateSubcategory: (categoryId: number) => void;
  onEditSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
}

export function CategoryTreeItem({
  category,
  onEdit,
  onDelete,
  onDeleteSubcategory,
  onCreateSubcategory,
  onEditSubcategory,
}: CategoryTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const subcategories = category.subcategories ?? [];
  const hasSubcategories = subcategories.length > 0;

  return (
    <div>
      {/* Category Row */}
      <div className="flex items-center h-[61px] border-b border-border bg-background hover:bg-secondary/50 transition-colors px-4">
        <div className="w-6 flex justify-center">
          {hasSubcategories ? (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          ) : (
            <div className="w-4" />
          )}
        </div>

        {/* Category Name */}
        <div className="flex items-center gap-3 flex-1 ml-2">
          <div>
            <p className="font-semibold text-sm text-foreground">{category.name}</p>
            <p className="text-xs text-muted-foreground">{category.productType}</p>
          </div>
        </div>

        {/* Product Count */}
        <div className="px-3 py-1 bg-card border border-border rounded-full text-xs text-muted-foreground mr-4">
          {subcategories.length} subcategories
        </div>

        {/* Status Badge */}
        <div className="mr-4">
          <span
            className={cn(
              "px-2 py-1 rounded text-xs font-medium",
              category.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800",
            )}
          >
            {category.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onCreateSubcategory(category.id)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 transition cursor-pointer"
            title="Add subcategory"
          >
            <Plus size={14} />
          </button>
          <DatatableActions
            itemName={category.name}
            onEdit={() => onEdit(category)}
            onConfirm={() => onDelete(category.id)}
          />
        </div>
      </div>

      {/* Subcategories */}
      {isExpanded && hasSubcategories && (
        <div className="bg-primary/5 ">
          {subcategories.map((subcategory) => (
            <div
              key={subcategory.id}
              className="flex items-center h-[49px] border-b border-border/50 px-4 ml-0 hover:bg-primary/10 transition-colors transition-colors"
            >
              {/* Vertical line connector */}
              <div className="w-4 flex justify-center mr-2">
                <div className="w-px h-full bg-border" />
              </div>

              {/* Subcategory Name */}
              <div className="flex items-center gap-2 flex-1 ">
                <div className="text-sm text-muted-foreground font-medium">{subcategory.name}</div>
              </div>

              {/* Status Badge */}
              <div className="mr-4">
                <span
                  className={cn(
                    "px-2 py-1 rounded text-xs font-medium",
                    subcategory.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800",
                  )}
                >
                  {subcategory.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <DatatableActions
                  itemName={subcategory.name}
                  onEdit={() => onEditSubcategory?.(category.id, subcategory)}
                  onConfirm={() => onDeleteSubcategory(category.id, subcategory.id)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
