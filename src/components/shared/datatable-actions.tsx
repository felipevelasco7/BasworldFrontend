"use client";

/**
 * DatatableActions
 *
 * Row-level action buttons for data tables: view (eye), edit (pen), delete (trash).
 * Delete shows a confirmation AlertDialog before calling onConfirm.
 * View and edit buttons are optional — omit the prop to hide the button.
 *
 * Props:
 *   itemName    — entity name shown in the delete dialog ("Are you sure you want to delete X?")
 *   description — optional extra sentence in the delete dialog body
 *   onConfirm   — async delete handler; button shows "Deleting..." while pending
 *   onView      — optional; renders the eye icon button when provided
 *   onEdit      — optional; renders the pen icon button when provided
 *
 * Usage (inside a Column render):
 *   {
 *     header: "",
 *     key: "id",
 *     render: (item) => (
 *       <DatatableActions
 *         itemName={item.name}
 *         onConfirm={() => handleDelete(item.id)}
 *         onView={() => handleView(item)}
 *         onEdit={() => handleEdit(item)}
 *       />
 *     ),
 *   }
 *
 * Used by:
 *   - src/app/products/page.tsx
 *   - src/app/availability/page.tsx
 *   - src/app/depots/page.tsx
 *   - src/app/categories/page.tsx
 */

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { PenLine } from "lucide-react";
import { Eye } from "lucide-react";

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

type DatatableActionsProps = Readonly<{
  itemName: string;
  description?: string;
  onConfirm: () => Promise<void>;
  onEdit?: () => void;
  onView?: () => void;
}>;

export function DatatableActions({
  itemName,
  description,
  onConfirm,
  onEdit,
  onView,
}: DatatableActionsProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm() {
    try {
      setIsDeleting(true);
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  }

  function handleEdit() {
    onEdit?.();
  }

  function handleView() {
    onView?.();
  }

  return (
    <div className="flex items-center justify-end gap-1">
      {onView && (
        <button
          type="button"
          onClick={handleView}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 hover:text-info transition cursor-pointer"
          aria-label={`View ${itemName}`}
          title="View details"
        >
          <Eye size={14} />
        </button>
      )}
      {onEdit && (
        <button
          type="button"
          onClick={handleEdit}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 transition cursor-pointer"
          aria-label={`Edit ${itemName}`}
          title="Edit details"
        >
          <PenLine size={14} />
        </button>
      )}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 hover:text-destructive transition cursor-pointer"
            aria-label={`Delete ${itemName}`}
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {itemName}?{" "}
              {description ?? "This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={isDeleting} onClick={handleConfirm}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
