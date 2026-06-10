"use client";

/**
 * RadioOptionGroup
 *
 * Styled radio pill group — each option is a bordered label with a color when selected.
 * Used anywhere a small set of mutually exclusive values needs to be chosen visually.
 *
 * Props:
 *   options   — array of RadioOption<T> defining value, label, and selected colors
 *   value     — currently selected value (controlled)
 *   onChange  — called with the new value when selection changes
 *   idPrefix  — unique string prefix for input ids; prevents id collisions when
 *               multiple groups appear on the same page (e.g. "edit-product-status")
 *   size      — "md" (default, 33.5px tall) for create forms | "sm" (32px) for entity cards
 *
 * RadioOption<T> shape:
 *   value             — the enum/string value submitted to the form
 *   label             — display text inside the pill
 *   selectedClassName — Tailwind classes applied to the label when this option is active
 *   indicatorClassName — optional classes applied to the radio dot (override its checked color)
 *
 * Usage (react-hook-form Controller):
 *   <Controller
 *     name="status"
 *     control={control}
 *     render={({ field }) => (
 *       <RadioOptionGroup
 *         options={STATUS_OPTIONS}
 *         value={field.value}
 *         onChange={field.onChange}
 *         idPrefix="edit-product-status"
 *         size="sm"
 *       />
 *     )}
 *   />
 *
 * Used by:
 *   - src/app/products/_components/product-card.tsx          (status, size="sm")
 *   - src/app/products/create/_components/create-product-form.tsx (status, size="md")
 *   - src/app/availability/_components/availability-card.tsx  (available + status, size="sm")
 *   - src/app/availability/create/_components/create-availability-form.tsx (available + status)
 *   - src/app/depots/_components/country-form.tsx             (status, size="sm")
 *   - src/app/depots/_components/depot-form.tsx               (status, size="sm")
 */

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

const UNSELECTED_CLASS = "border-border bg-card text-muted-foreground";

// Shared option arrays for the three-value status pattern used across all entities.
// Import these instead of re-defining locally.
export const ENTITY_STATUS_OPTIONS: RadioOption<"ACTIVE" | "DRAFT" | "ARCHIVED">[] = [
  {
    value: "ACTIVE",
    label: "Active",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "DRAFT",
    label: "Draft",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
  {
    value: "ARCHIVED",
    label: "Archived",
    selectedClassName: "border-muted-foreground bg-muted text-foreground",
    indicatorClassName: "data-checked:border-muted-foreground data-checked:bg-muted-foreground",
  },
];

// Shared option array for boolean available/unavailable fields.
export const AVAILABLE_OPTIONS: RadioOption<"true" | "false">[] = [
  {
    value: "true",
    label: "Available",
    selectedClassName: "border-primary bg-secondary text-secondary-foreground",
  },
  {
    value: "false",
    label: "Unavailable",
    selectedClassName: "border-status-draft bg-status-draft-subtle text-status-draft",
    indicatorClassName: "data-checked:border-status-draft data-checked:bg-status-draft",
  },
];

export type RadioOption<T extends string> = {
  value: T;
  label: string;
  selectedClassName: string;
  indicatorClassName?: string;
};

interface RadioOptionGroupProps<T extends string> {
  options: RadioOption<T>[];
  value: T;
  onChange: (value: T) => void;
  idPrefix: string;
  size?: "sm" | "md";
}

export function RadioOptionGroup<T extends string>({
  options,
  value,
  onChange,
  idPrefix,
  size = "md",
}: RadioOptionGroupProps<T>) {
  const isSmall = size === "sm";
  return (
    <RadioGroup value={value} onValueChange={onChange} className="flex w-auto flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option.value}
          htmlFor={`${idPrefix}-${option.value}`}
          className={cn(
            "flex cursor-pointer select-none items-center rounded-md border font-medium transition-colors",
            isSmall ? "h-8 gap-1.5 px-2.5 text-[12px]" : "h-[33.5px] gap-2 px-3 text-[13px]",
            value === option.value ? option.selectedClassName : UNSELECTED_CLASS,
          )}
        >
          <RadioGroupItem
            value={option.value}
            id={`${idPrefix}-${option.value}`}
            className={cn("pointer-events-none", option.indicatorClassName)}
          />
          {option.label}
        </label>
      ))}
    </RadioGroup>
  );
}
