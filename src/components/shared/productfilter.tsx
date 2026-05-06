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
import { Column } from "./datatable";
import {
  FilterOptions,
  OFFERING_MODE_LABELS,
  PRODUCT_STATUS_LABELS,
  PRODUCT_TYPE_REVERSE_MAP,
} from "@/lib/types";

//I really wanted for these pieces to be reusable, so this is the code that makes something "Generic". I used help
type FilterBarProps<T> = {
  columns: Column<T>[];
  filters: Record<string, string>;
  filterOptions: FilterOptions;
  onFiltersChange: (filters: Record<string, string>) => void;
  onSearchChange?: (searchTerm: string) => void;
};

export default function SearchFilter<T>({
  columns,
  filters,
  filterOptions,
  onFiltersChange,
  onSearchChange,
}: FilterBarProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const filterableColumns = columns.filter((column: Column<T>) => column.filterable);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onSearchChange?.(value);
  };

  return (
    <div className="bg-white border rounded-md p-4 flex items-center gap-4">
      <InputGroup className="w-64">
        <InputGroupInput
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>

      <div className="flex gap-4">
        {filterableColumns.map((column: Column<T>) => {
          const filterKey = String(column.key);
          let options: { label: string; value: string }[] = [];

          if (filterKey === "status") {
            options = filterOptions.statuses.map((status) => ({
              label: PRODUCT_STATUS_LABELS[status] ?? status,
              value: PRODUCT_STATUS_LABELS[status] ?? status,
            }));
          } else if (filterKey === "productType") {
            options = filterOptions.productTypes.map((type) => ({
              label: PRODUCT_TYPE_REVERSE_MAP[type] ?? type,
              value: PRODUCT_TYPE_REVERSE_MAP[type] ?? type,
            }));
          } else if (filterKey === "depotName") {
            options = filterOptions.depots.map((depot) => ({
              label: depot,
              value: depot,
            }));
          } else if (filterKey === "available") {
            options = filterOptions.availability.map((available) => ({
              label: available === "true" ? "Available" : "Unavailable",
              value: available === "true" ? "Available" : "Unavailable",
            }));
          } else if (filterKey === "offeringMode") {
            options = filterOptions.offeringModes.map((mode) => ({
              label: OFFERING_MODE_LABELS[mode] ?? mode,
              value: OFFERING_MODE_LABELS[mode] ?? mode,
            }));
          } else if (filterKey === "categoryName") {
            options = (filterOptions.categoryNames ?? []).map((v) => ({ label: v, value: v }));
          } else if (filterKey === "subcategoryName") {
            options = (filterOptions.subcategoryNames ?? []).map((v) => ({ label: v, value: v }));
          } else if (filterKey === "isActive") {
            options = (filterOptions.statuses as unknown as string[]).map((v) => ({
              label: v,
              value: v,
            }));
          }

          return (
            <div key={filterKey}>
              <Combobox
                items={options}
                value={filters[filterKey] ?? ""}
                onValueChange={(value) => {
                  if (!value) {
                    const updatedFilters = { ...filters };
                    delete updatedFilters[filterKey];
                    onFiltersChange(updatedFilters);
                    return;
                  }

                  onFiltersChange({
                    ...filters,
                    [filterKey]: value,
                  });
                }}
              >
                <ComboboxInput placeholder={`All ${column.header}`} showClear />
                <ComboboxContent>
                  <ComboboxEmpty>No items found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem key={item.value} value={item.value}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
          );
        })}
      </div>
    </div>
  );
}
