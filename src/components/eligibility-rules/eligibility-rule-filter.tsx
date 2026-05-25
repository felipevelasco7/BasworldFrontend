"use client";

import { useState } from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
} from "../ui/combobox";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { SearchIcon } from "lucide-react";
import { Column } from "../shared/datatable";
import {
  LOGICAL_OPERATOR_LABELS,
  CONDITION_TYPE_LABELS,
  type EligibilityRule,
} from "@/lib/types";

interface EligibilityRuleFilterOptions {
  logicalOperators: readonly string[];
  conditionTypes: readonly string[];
}

type EligibilityRuleFilterProps = {
  columns: Column<EligibilityRule>[];
  filters: Record<string, string>;
  filterOptions: EligibilityRuleFilterOptions;
  onFiltersChange: (filters: Record<string, string>) => void;
  onSearchChange?: (searchTerm: string) => void;
};

export function EligibilityRuleFilter({
  columns,
  filters,
  filterOptions,
  onFiltersChange,
  onSearchChange,
}: EligibilityRuleFilterProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const filterableColumns = columns.filter((column) => column.filterable);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    const newFilters = { ...filters, search: value };
    onFiltersChange(newFilters);
    onSearchChange?.(value);
  };

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange(newFilters);
  };

  return (
    <div className="bg-white border rounded-md p-4 flex items-center gap-4 flex-wrap">
      <InputGroup className="w-64">
        <InputGroupInput
          placeholder="Search by product or depot..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon className="w-4 h-4" />
        </InputGroupAddon>
      </InputGroup>

      <div className="flex gap-2 flex-wrap">
        {filterableColumns.map((column) => {
          const filterKey = String(column.key);
          let options: { label: string; value: string }[] = [];

          if (filterKey === "logicalOperator") {
            options = Array.from(filterOptions.logicalOperators).map((op) => ({
              label: LOGICAL_OPERATOR_LABELS[op as keyof typeof LOGICAL_OPERATOR_LABELS] ?? op,
              value: op,
            }));
          } else if (filterKey === "active") {
            options = [
              { label: "Active", value: "true" },
              { label: "Inactive", value: "false" },
            ];
          }

          if (options.length === 0) return null;

          return (
            <Combobox key={filterKey}>
              <ComboboxInput
                placeholder={column.header}
                value={filters[filterKey] ?? ""}
                onChange={(e) => handleFilterChange(filterKey, e.target.value)}
              />
              <ComboboxContent>
                <ComboboxEmpty>No {column.header.toLowerCase()} found.</ComboboxEmpty>
                <ComboboxList>
                  {options.map((option) => (
                    <ComboboxItem key={option.value} value={option.value}>
                      {option.label}
                    </ComboboxItem>
                  ))}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          );
        })}
      </div>
    </div>
  );
}