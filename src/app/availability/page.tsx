"use client";

import { OFFERING_MODE_LABELS } from "@/lib/types/product";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { DatatableActions } from "../../components/shared/datatable-actions";
import { AvailabilityDetailsCard } from "./_components/availability-details-card";
import { ProductAvailability, FilterOptions, OfferingMode } from "@/lib/types/product";
import {
  getProductAvailability,
  getFilterOptions,
  getFilteredProductAvailability,
  deleteProductAvailability,
} from "../../lib/api/products";

const OFFERING_MODE_BADGE_CONFIG: Record<
  OfferingMode,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  MANDATORY: {
    className: "bg-red-100 text-red-700 border-none",
  },
  OPT_IN: {
    className: "bg-blue-100 text-blue-700 border-none",
  },
  OPT_OUT: {
    className: "bg-purple-100 text-purple-700 border-none",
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
        ? "border-none bg-secondary text-secondary-foreground"
        : "border-none bg-status-draft-subtle text-status-draft",
  },
  {
    header: "Price",
    key: "price",
    render: (item) => item.price,
    filterable: false,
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
    render: (item) => OFFERING_MODE_LABELS[item.offeringMode],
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
  const [selectedAvailability, setSelectedAvailability] = useState<ProductAvailability | null>(
    null,
  );
  const [isAvailabilityEditing, setIsAvailabilityEditing] = useState(false);
  const [openInEditMode, setOpenInEditMode] = useState(false);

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

  function handleViewAvailability(item: ProductAvailability) {
    setOpenInEditMode(false);
    setIsAvailabilityEditing(false);
    setSelectedAvailability(item);
  }

  function handleEditAvailability(item: ProductAvailability) {
    setOpenInEditMode(true);
    setIsAvailabilityEditing(true);
    setSelectedAvailability(item);
  }

  async function refreshAvailabilityAfterUpdate() {
    try {
      const allAvailability = await getProductAvailability();

      setAvailability(allAvailability);

      const updatedAvailability = allAvailability.find(
        (item) =>
          item.productId === selectedAvailability?.productId &&
          item.depotId === selectedAvailability?.depotId,
      );

      if (updatedAvailability) {
        setSelectedAvailability(updatedAvailability);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to refresh availability");
    }
  }

  async function handleDeleteAvailability(productId: number, depotId: number) {
    try {
      await deleteProductAvailability(String(productId), String(depotId));
      setAvailability((prev) =>
        prev.filter((a) => !(a.productId === productId && a.depotId === depotId)),
      );
      toast.success("Availability deleted");
      setSelectedAvailability(null);
    } catch (error) {
      toast.error("Failed to delete availability", {
        description: error instanceof Error ? error.message : "Something went wrong.",
      });
    }
  }

  const columnsWithActions: Column<ProductAvailability>[] = [
    ...productAvailabilityColumns,
    {
      header: "",
      key: "productId",
      filterable: false,
      render: (item: ProductAvailability) => (
        <DatatableActions
          productName={item.productName}
          onConfirm={() => handleDeleteAvailability(item.productId, item.depotId)}
          onView={() => handleViewAvailability(item)}
          onEdit={() => handleEditAvailability(item)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Availability</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            View where products are available, their depot, stock quantity, and offering mode.
          </p>
        </div>

        <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
          <Link href="/availability/create">
            {" "}
            <Plus /> Assign to Depot
          </Link>
        </Button>
      </div>

      <SearchFilter
        columns={columnsWithActions}
        filters={filters}
        filterOptions={filterOptions}
        onFiltersChange={handleFiltersChange}
        onSearchChange={(term) => {
          const updated = { ...filters };
          if (term) updated.productName = term;
          else delete updated.productName;
          handleFiltersChange(updated);
        }}
      />

      <ViewProducts data={availability} columns={columnsWithActions} />

      {selectedAvailability && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isAvailabilityEditing) setSelectedAvailability(null);
          }}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
              <AvailabilityDetailsCard
                availability={selectedAvailability}
                initialEditing={openInEditMode}
                onEditingChange={setIsAvailabilityEditing}
                onClose={() => setSelectedAvailability(null)}
                onUpdated={refreshAvailabilityAfterUpdate}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
