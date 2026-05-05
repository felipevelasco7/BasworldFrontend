"use client";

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
  productName: string;
  onConfirm: () => Promise<void>;
  onEdit?: () => void;
  onView?: () => void;
}>;

export function DatatableActions({
  productName,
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
    <div className="flex items-center justify-center gap-1">
      {onView && (
        <button
          type="button"
          onClick={handleView}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 hover:text-info transition cursor-pointer"
          aria-label={`View ${productName}`}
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
          aria-label={`Edit ${productName}`}
          title="Edit details"
        >
          <PenLine size={14} />
        </button>
      )}
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-50 hover:opacity-100 hover:text-destructive transition cursor-pointer"
            aria-label={`Delete ${productName}`}
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete product?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {productName}? This action cannot be undone.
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
