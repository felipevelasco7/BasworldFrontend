"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { ProductAvailability, FilterOptions, OfferingMode } from "@/lib/types/product";
import {
  getProductAvailability,
  getFilterOptions,
  getFilteredProductAvailability,
} from "../../lib/api/products";

const OFFERING_MODE_BADGE_CONFIG: Record<
  OfferingMode,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  MANDATORY: {
    className: "bg-red-100 text-red-700",
  },
  OPT_IN: {
    className: "bg-blue-100 text-blue-700",
  },
  OPT_OUT: {
    className: "bg-purple-100 text-purple-700",
  },
};

const productAvailabilityColumns: Column<ProductAvailability>[] = [
  {
    header: "Product Name",
    key: "productName",
    render: (item) => item.productName,
    filterable: false,
  },
  {
    header: "Depot",
    key: "depotName",
    render: (item) => item.depotName,
    filterable: true,
    displayType: "badge",
  },
  {
    header: "Available",
    key: "available",
    render: (item) => (item.available ? "Available" : "Unavailable"),
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) =>
      item.available
        ? "border-primary bg-secondary text-secondary-foreground"
        : "border-status-draft bg-status-draft-subtle text-status-draft",
  },
  {
    header: "Stock",
    key: "stockQuantity",
    render: (item) => item.stockQuantity,
    filterable: false,
  },
  {
    header: "Offering Mode",
    key: "offeringMode",
    render: (item) => item.offeringMode,
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) => OFFERING_MODE_BADGE_CONFIG[item.offeringMode].className ?? "",
    getBadgeVariant: (item) => OFFERING_MODE_BADGE_CONFIG[item.offeringMode].variant,
  },
];

export default function AvailabilityPage() {
  const [availability, setAvailability] = useState<ProductAvailability[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    statuses: [],
    productTypes: [],
    depots: [],
    availability: [],
    offeringModes: [],
  });

  useEffect(() => {
    async function loadData() {
      const availabilityData = await getProductAvailability();
      setAvailability(availabilityData);

      const options = await getFilterOptions();
      setFilterOptions(options);
    }

    loadData();
  }, []);

  async function handleFiltersChange(newFilters: Record<string, string>) {
    setFilters(newFilters);

    const hasFilters = Object.values(newFilters).some((value) => value !== "");

    if (hasFilters) {
      const filteredData = await getFilteredProductAvailability(newFilters);
      setAvailability(filteredData);
    } else {
      const allData = await getProductAvailability();
      setAvailability(allData);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Availability</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            View where products are available, their depot, stock quantity, and offering mode.
          </p>
        </div>

        <Button asChild>
          <Link href="/availability/create">Assign to Depot</Link>
        </Button>
      </div>

      <SearchFilter
        columns={productAvailabilityColumns}
        filters={filters}
        filterOptions={filterOptions}
        onFiltersChange={handleFiltersChange}
      />

      <ViewProducts data={availability} columns={productAvailabilityColumns} />
    </div>
  );
}
