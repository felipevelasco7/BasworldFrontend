"use client";

import { useState } from "react";
import type { Category, Subcategory } from "@/lib/types";
import { ChevronDown, ChevronRight, Trash2, Edit2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "../ui/button";

interface CategoryTreeItemProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: number) => void;
  onToggleActive: (id: number, isActive: boolean) => void;
  onDeleteSubcategory: (categoryId: number, subcategoryId: number) => void;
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
  const [isExpanded, setIsExpanded] = useState(true);
  const subcategories = category.subcategories ?? [];
  const hasSubcategories = subcategories.length > 0;

  return (
    <div>
      {/* Category Row */}
      <div className="flex items-center h-[61px] border-b border-border bg-background hover:bg-secondary/20 transition-colors px-4">
        {/* Expand/Collapse Icon */}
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

        {/* Category Icon & Name */}
        <div className="flex items-center gap-3 flex-1 ml-2">
          <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <div className="w-4 h-4 bg-green-700 rounded-sm" />
          </div>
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
            onClick={() => onCreateSubcategory(category.id)}
            className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors"
            title="Add subcategory"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => onEdit(category)}
            className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors"
            title="Edit"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                className="p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete category?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{category.name}"? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={() => onDelete(category.id)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Subcategories */}
      {isExpanded && hasSubcategories && (
        <div className="bg-secondary/30">
          {subcategories.map((subcategory) => (
            <div
              key={subcategory.id}
              className="flex items-center h-[49px] border-b border-border/50 px-4 ml-6 hover:bg-secondary/20 transition-colors"
            >
              {/* Vertical line connector */}
              <div className="w-4 flex justify-center mr-2">
                <div className="w-px h-full bg-border" />
              </div>

              {/* Subcategory Name */}
              <div className="flex items-center gap-2 flex-1">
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
                <button
                  onClick={() => onEditSubcategory?.(category.id, subcategory)}
                  className="p-2 hover:bg-secondary rounded-md text-muted-foreground hover:text-foreground transition-colors"
                  title="Edit subcategory"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      className="p-2 hover:bg-destructive/10 rounded-md text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete subcategory"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent size="sm">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete subcategory?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{subcategory.name}"? This action cannot be
                        undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        variant="destructive"
                        onClick={() => onDeleteSubcategory(category.id, subcategory.id)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
