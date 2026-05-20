"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

const UNSELECTED_CLASS = "border-border bg-card text-muted-foreground";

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
