"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

interface EditFormShellProps {
  header: ReactNode;
  onCancel: () => void;
  onSave: () => void;
  isSaving?: boolean;
  children: ReactNode;
}

export function EditFormShell({
  header,
  onCancel,
  onSave,
  isSaving,
  children,
}: EditFormShellProps) {
  return (
    <Card>
      <div className="flex flex-row items-start justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex-1">{header}</div>
        <div className="flex items-center gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-[13px]">
                Cancel
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent size="sm">
              <AlertDialogHeader>
                <AlertDialogTitle>Discard changes?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to cancel? All unsaved changes will be lost.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep editing</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onCancel}>
                  Discard
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" onClick={onSave} disabled={isSaving} className="text-[13px]">
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
      <div className="px-6 py-2">{children}</div>
    </Card>
  );
}
