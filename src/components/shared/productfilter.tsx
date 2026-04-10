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
import { FilterOptions } from "@/lib/types";

//I really wanted for these pieces to be reusable, so this is the code that makes something "Generic". I used help
type FilterBarProps<T> = {
  columns: Column<T>[];
  data: T[];
  filters: Record<string, string>;
  filterOptions: FilterOptions;
  onFiltersChange: (filters: Record<string, string>) => void;
};

export default function SearchFilter<T>({
  columns,
  data,
  filters,
  filterOptions,
  onFiltersChange,
}: FilterBarProps<T>) {
  const filterableColumns = columns.filter((column: Column<T>) => column.filterable);

  return (
    <div className="bg-white border rounded-md p-4 flex items-center gap-4">
      <InputGroup className="w-64">
        <InputGroupInput placeholder="Search..." />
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
              label: status,
              value: status,
            }));
          }

          if (filterKey === "productType") {
            options = filterOptions.productTypes.map((type) => ({
              label: type,
              value: type,
            }));
          }

          return (
            <div key={filterKey}>
              <Combobox items={options}>
                <ComboboxInput placeholder={`All ${column.header}`} />
                <ComboboxContent>
                  <ComboboxEmpty>No items found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem
                        key={item.value}
                        value={item.value}
                        onClick={() =>
                          onFiltersChange({
                            ...filters,
                            [filterKey]: item.value,
                          })
                        }
                      >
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
