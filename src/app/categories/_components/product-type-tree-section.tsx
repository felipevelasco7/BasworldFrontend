"use client";

import { useState } from "react";
import type { Category, Subcategory } from "@/lib/types";
import { ChevronDown, Package, FileText, Wrench, Plus } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CategoryTreeItem } from "./category-tree-item";
import { PRODUCT_TYPE_LABELS } from "@/lib/types/product";
import type { ProductType } from "@/lib/types/product";
import { Button } from "@/components/ui/button";

interface ProductTypeTreeSectionProps {
  productType: string;
  categories: Category[];
  isFiltering?: boolean;
  onEditCategory: (cat: Category) => void;
  onDeleteCategory: (id: number) => Promise<void>;
  onDeleteSubcategory: (categoryId: number, subcategoryId: number) => Promise<void>;
  onCreateSubcategory: (categoryId: number) => void;
  onEditSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
  onCreateCategory?: (productType: string) => void;
  onViewCategory?: (cat: Category) => void;
  onViewSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
}

const PRODUCT_TYPE_ICONS: Record<string, React.ReactNode> = {
  PHYSICAL: <Package size={15} />,
  DOCUMENT: <FileText size={15} />,
  SERVICE: <Wrench size={15} />,
};

export function ProductTypeTreeSection({
  productType,
  categories,
  isFiltering,
  onEditCategory,
  onDeleteCategory,
  onDeleteSubcategory,
  onCreateSubcategory,
  onEditSubcategory,
  onCreateCategory,
  onViewCategory,
  onViewSubcategory,
}: ProductTypeTreeSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible
      open={isFiltering ? true : isOpen}
      onOpenChange={setIsOpen}
      className="rounded-lg border border-border bg-card shadow-sm overflow-hidden"
    >
      <div className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted/50">
        <CollapsibleTrigger className="group flex flex-1 items-center gap-3 text-left">
          <ChevronDown
            size={18}
            className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
          />
          <div className="flex items-center gap-2.5">
            <span className="text-muted-foreground">
              {PRODUCT_TYPE_ICONS[productType] ?? <Package size={15} />}
            </span>
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {PRODUCT_TYPE_LABELS[productType as ProductType] ?? productType}
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {categories.length} {categories.length === 1 ? "category" : "categories"}
              </p>
            </div>
          </div>
        </CollapsibleTrigger>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-[12px] text-muted-foreground"
          onClick={() => onCreateCategory?.(productType)}
        >
          <Plus size={13} />
          Add category
        </Button>
      </div>

      <CollapsibleContent>
        <div className="border-t border-border divide-y divide-border">
          {categories.map((category) => (
            <CategoryTreeItem
              key={category.id}
              category={category}
              isFiltering={isFiltering}
              onEdit={onEditCategory}
              onDelete={onDeleteCategory}
              onDeleteSubcategory={onDeleteSubcategory}
              onCreateSubcategory={onCreateSubcategory}
              onEditSubcategory={onEditSubcategory}
              onView={onViewCategory}
              onViewSubcategory={onViewSubcategory}
            />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
