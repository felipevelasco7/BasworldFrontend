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

type FilterBarProps<T> = {
  columns: Column<T>[];
  filters: Record<string, string>;
  filterOptions: Record<string, string[]>;
  onFiltersChange: (filters: Record<string, string>) => void;
  onSearchChange?: (searchTerm: string) => void;
};

const FILTER_KEY_MAP: Record<string, string> = {
  productType: "productTypes",
  status: "statuses",
  isActive: "statuses",
  categoryName: "categoryNames",
  subcategoryName: "subcategoryNames",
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
          // Mapear el nombre de la columna al nombre correcto en filterOptions
          const filterOptionsKey = FILTER_KEY_MAP[filterKey] || filterKey;
          const options =
            (filterOptions[filterOptionsKey] ?? []).map((value) => ({
              label: value,
              value: value,
            })) || [];

          // Si no hay opciones para este filtro, no renderizar
          if (options.length === 0) return null;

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
