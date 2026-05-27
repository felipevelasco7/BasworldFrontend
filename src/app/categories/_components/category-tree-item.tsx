"use client";

import { useState } from "react";
import type { Category, Subcategory } from "@/lib/types";
import { ChevronDown, Plus } from "lucide-react";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface CategoryTreeItemProps {
  category: Category;
  isFiltering?: boolean;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => Promise<void>;
  onDeleteSubcategory: (categoryId: number, subcategoryId: number) => Promise<void>;
  onCreateSubcategory: (categoryId: number) => void;
  onEditSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
  onView?: (category: Category) => void;
  onViewSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
}

export function CategoryTreeItem({
  category,
  isFiltering,
  onEdit,
  onDelete,
  onDeleteSubcategory,
  onCreateSubcategory,
  onEditSubcategory,
  onView,
  onViewSubcategory,
}: CategoryTreeItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const subcategories = category.subcategories ?? [];

  return (
    <Collapsible open={isFiltering ? true : isOpen} onOpenChange={setIsOpen}>
      <div className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/40">
        <CollapsibleTrigger className="group flex flex-1 items-center gap-3 text-left">
          <ChevronDown
            size={16}
            className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">{category.name}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {subcategories.length} {subcategories.length === 1 ? "subcategory" : "subcategories"}
            </p>
          </div>
        </CollapsibleTrigger>

        <div className="flex items-center gap-2 shrink-0">
          <Badge
            variant={category.status === "ACTIVE" ? "secondary" : "outline"}
            className={
              category.status === "DRAFT"
                ? "border-none bg-status-draft-subtle text-status-draft"
                : undefined
            }
          >
            {category.status === "ACTIVE"
              ? "Active"
              : category.status === "DRAFT"
                ? "Draft"
                : "Archived"}
          </Badge>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 gap-1 px-2 text-[12px] text-muted-foreground"
            onClick={() => onCreateSubcategory(category.id)}
          >
            <Plus size={13} />
            Add subcategory
          </Button>
          <DatatableActions
            itemName={category.name}
            onView={onView ? () => onView(category) : undefined}
            onEdit={() => onEdit(category)}
            onConfirm={() => onDelete(category.id)}
          />
        </div>
      </div>

      <CollapsibleContent>
        <div className="border-t border-border divide-y divide-border">
          {subcategories.map((subcategory) => (
            <div
              key={subcategory.id}
              className="group flex items-center justify-between gap-4 pl-12 pr-4 py-2.5 transition-colors hover:bg-muted/30"
            >
              <p className="text-sm text-foreground flex-1 truncate">{subcategory.name}</p>
              <div className="flex items-center gap-2 shrink-0">
                <Badge
                  variant={subcategory.status === "ACTIVE" ? "secondary" : "outline"}
                  className={
                    subcategory.status === "DRAFT"
                      ? "border-none bg-status-draft-subtle text-status-draft"
                      : undefined
                  }
                >
                  {subcategory.status === "ACTIVE"
                    ? "Active"
                    : subcategory.status === "DRAFT"
                      ? "Draft"
                      : "Archived"}
                </Badge>
                <DatatableActions
                  itemName={subcategory.name}
                  onView={
                    onViewSubcategory
                      ? () => onViewSubcategory(category.id, subcategory)
                      : undefined
                  }
                  onEdit={() => onEditSubcategory?.(category.id, subcategory)}
                  onConfirm={() => onDeleteSubcategory(category.id, subcategory.id)}
                />
              </div>
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
