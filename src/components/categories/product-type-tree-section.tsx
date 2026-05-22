"use client";

import { useState } from "react";
import type { Category, Subcategory } from "@/lib/types";
import { ChevronDown, ChevronRight, Package, FileText, Wrench, Plus } from "lucide-react";
import { CategoryTreeItem } from "./category-tree-item";
import { PRODUCT_TYPE_LABELS } from "@/lib/types/product";
import type { ProductType } from "@/lib/types/product";

interface ProductTypeTreeSectionProps {
  productType: string;
  categories: Category[];
  onEditCategory: (cat: Category) => void;
  onDeleteCategory: (id: number) => Promise<void>;
  onDeleteSubcategory: (categoryId: number, subcategoryId: number) => Promise<void>;
  onCreateSubcategory: (categoryId: number) => void;
  onEditSubcategory?: (categoryId: number, subcategory: Subcategory) => void;
  onCreateCategory?: (productType: string) => void;
}

const PRODUCT_TYPE_ICONS: Record<string, React.ReactNode> = {
  PHYSICAL: <Package className="w-4 h-4 bg-green-100" />,
  DOCUMENT: <FileText className="w-4 h-4 bg-green-100" />,
  SERVICE: <Wrench className="w-4 h-4 bg-green-100" />,
};

export function ProductTypeTreeSection({
  productType,
  categories,
  onEditCategory,
  onDeleteCategory,
  onDeleteSubcategory,
  onCreateSubcategory,
  onEditSubcategory,
  onCreateCategory,
}: ProductTypeTreeSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <div>
      {/* Product Type Header */}
      <div className="flex items-center h-[61px] border-b border-border bg-white hover:bg-secondary/50 transition-colors px-4">
        <div className="w-6 flex justify-center">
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
        </div>

        {/* Icon & Name */}
        <div className="flex items-center gap-3 flex-1 ml-2">
          <div className="text-muted-foreground">
            {PRODUCT_TYPE_ICONS[productType] || <Package className="w-4 h-4" />}
          </div>
          <div>
            <p className="font-semibold text-sm text-foreground">
              {PRODUCT_TYPE_LABELS[productType as ProductType] ?? productType}
            </p>
            <p className="text-xs text-muted-foreground">{categories.length} categories</p>
          </div>
        </div>
        {/* Add Category Button */}
        <button
          onClick={() => onCreateCategory?.(productType)}
          className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors"
          title="Add category"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Categories under this product type */}
      {isExpanded && (
        <div className="bg-secondary/10">
          {categories.map((category) => (
            <div key={category.id} className="ml-6">
              <CategoryTreeItem
                category={category}
                onEdit={onEditCategory}
                onDelete={onDeleteCategory}
                onToggleActive={() => {}}
                onDeleteSubcategory={onDeleteSubcategory}
                onCreateSubcategory={onCreateSubcategory}
                onEditSubcategory={onEditSubcategory}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
