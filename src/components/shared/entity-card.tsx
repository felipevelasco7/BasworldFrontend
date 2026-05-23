"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { PenLine, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface EntityCardNameInputProps extends ComponentPropsWithRef<"input"> {
  error?: string;
}

export function EntityCardNameInput({ error, className, ...inputProps }: EntityCardNameInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <Input
        aria-label="Name"
        className={cn("h-9.5 text-lg font-bold", className)}
        aria-invalid={!!error}
        {...inputProps}
      />
      {error && <p className="text-[11.5px] text-destructive">{error}</p>}
    </div>
  );
}

interface EntityCardRowProps {
  label: string;
  required?: boolean;
  error?: string;
  last?: boolean;
  align?: "center" | "start";
  children: ReactNode;
}

export function EntityCardRow({
  label,
  required,
  error,
  last,
  align = "center",
  children,
}: EntityCardRowProps) {
  return (
    <div
      className={cn(
        "flex justify-between py-3",
        align === "center" ? "items-center" : "items-start",
        !last && "border-b border-border",
      )}
    >
      <p className="text-[13px] font-bold text-foreground">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </p>
      <div className="flex flex-col gap-1 text-[13px] text-foreground">
        {children}
        {error && <p className="text-[11px] text-destructive">{error}</p>}
      </div>
    </div>
  );
}

/**
 * EntityCard / EntityCardRow / EntityCardNameInput
 *
 * The single reusable card shell for all entity view, edit, and create panels.
 *
 * ── mode="view" ──────────────────────────────────────────────────────────────
 *   title   — entity name shown in the header (required)
 *   badge   — status Badge next to the title (optional)
 *   onEdit  — renders a pen icon button; opens edit mode
 *   onClose — renders an X icon button; closes the panel
 *
 * ── mode="edit" ──────────────────────────────────────────────────────────────
 *   header  — editable slot in the header (required). Use EntityCardNameInput for
 *             the entity name, compose freely for richer headers:
 *               header={<EntityCardNameInput error={errors.name?.message} {...register("name")} />}
 *   onSave  — called when the user clicks "Save changes"; pass handleSubmit(onSubmit)
 *   onCancel — called after the discard confirmation; should reset() and exit edit mode
 *
 * ── mode="create" ────────────────────────────────────────────────────────────
 *   title   — static label shown in the header, e.g. "Add country" (required)
 *   onSave  — called when the user clicks "Create"; pass handleSubmit(onSubmit)
 *   onCancel — closes the form without saving
 *   Used ONLY for small supporting entities (Category, Subcategory, Country).
 *   Large entities have dedicated /create pages instead.
 *
 * ── asModal ──────────────────────────────────────────────────────────────────
 *   When true, wraps the card in a fixed full-screen overlay (max-w-2xl).
 *   Always true for small entities rendered inline on a list page.
 *   False (default) for large entity panels where the parent page owns the overlay.
 *
 * ── EntityCardRow ─────────────────────────────────────────────────────────────
 *   label     — row label on the left (required)
 *   required  — shows a red asterisk after the label
 *   error     — validation error shown below the right slot
 *   last      — omits the bottom border (use on the final row)
 *   align     — "center" (default) | "start" (for tall inputs like Textarea)
 *   children  — right-side content: plain text in view mode, Input/Combobox/etc. in edit mode
 *
 * ── EntityCardNameInput ───────────────────────────────────────────────────────
 *   Styled large Input for the entity name in edit/create headers.
 *   Spread register("name") directly: {...register("name", { required: "..." })}
 *   Pass error={errors.name?.message} for inline validation display.
 *
 * Used by:
 *   - src/app/products/_components/product-card.tsx
 *   - src/app/availability/_components/availability-card.tsx
 *   - src/app/depots/_components/depot-form.tsx
 *   - src/app/depots/_components/country-form.tsx
 *   - src/app/categories/_components/category-form.tsx
 *   - src/app/categories/_components/subcategory-form.tsx
 */

type ViewProps = {
  mode: "view";
  title: ReactNode;
  badge?: ReactNode;
  onEdit?: () => void;
  onClose?: () => void;
  asModal?: boolean;
  children: ReactNode;
};

type CreateProps = {
  mode: "create";
  /** Static label shown as h2 in the header. E.g. "Create Category". */
  title: ReactNode;
  onSave: () => void;
  onCancel: () => void;
  isSaving?: boolean;
  asModal?: boolean;
  children: ReactNode;
};

type EditProps = {
  mode: "edit";
  /**
   * Editable header slot. Use EntityCardNameInput for the entity's name:
   *   header={<EntityCardNameInput error={errors.name?.message} {...register("name")} />}
   * For richer headers (e.g. with a badge or subtitle), compose freely.
   */
  header: ReactNode;
  onSave: () => void;
  onCancel: () => void;
  isSaving?: boolean;
  asModal?: boolean;
  children: ReactNode;
};

export type EntityCardProps = ViewProps | CreateProps | EditProps;

function EditActions({
  onCancel,
  onSave,
  isSaving,
  mode,
}: {
  onCancel: () => void;
  onSave: () => void;
  isSaving?: boolean;
  mode: "edit" | "create";
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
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

      <Button onClick={onSave} size="sm" disabled={isSaving} className="text-[13px]">
        {isSaving ? "Saving…" : mode === "create" ? "Create" : "Save changes"}
      </Button>
    </div>
  );
}

export function EntityCard(props: EntityCardProps) {
  const asModal = props.asModal ?? false;

  function renderHeader() {
    if (props.mode === "view") {
      return (
        <div className="flex flex-row items-center justify-between gap-4 border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <h2 className="text-[18px] font-semibold text-foreground">{props.title}</h2>
            {props.badge}
          </div>
          <div className="flex items-center gap-1">
            {props.onEdit && (
              <Button size="icon" variant="ghost" aria-label="Edit" onClick={props.onEdit}>
                <PenLine />
              </Button>
            )}
            {props.onClose && (
              <Button size="icon" variant="ghost" aria-label="Close" onClick={props.onClose}>
                <X />
              </Button>
            )}
          </div>
        </div>
      );
    }

    if (props.mode === "create") {
      return (
        <div className="flex flex-row items-center justify-between gap-4 border-b border-border px-6 py-4">
          <h2 className="text-[18px] font-semibold text-foreground">{props.title}</h2>
          <EditActions
            mode="create"
            onCancel={props.onCancel}
            onSave={props.onSave}
            isSaving={props.isSaving}
          />
        </div>
      );
    }

    // mode="edit": header slot is always top-aligned (Input may have error below it)
    return (
      <div className="flex flex-row items-start justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex-1">{props.header}</div>
        <EditActions
          mode="edit"
          onCancel={props.onCancel}
          onSave={props.onSave}
          isSaving={props.isSaving}
        />
      </div>
    );
  }

  const card = (
    <Card>
      {renderHeader()}
      <div className="px-6 py-2">{props.children}</div>
    </Card>
  );

  if (asModal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={props.mode === "view" ? props.onClose : undefined}
      >
        <div className="w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
          {card}
        </div>
      </div>
    );
  }

  return card;
}
