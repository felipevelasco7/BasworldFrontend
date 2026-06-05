"use client";

import { OFFERING_MODE_LABELS, OFFERING_MODE_BADGE_CONFIG } from "@/lib/types/product";
import { PageHeader } from "@/components/shared/page-header";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import ViewProducts, { Column } from "@/components/shared/datatable";
import SearchFilter from "@/components/shared/productfilter";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { AvailabilityCard } from "./_components/availability-card";
import { ProductAvailability, FilterOptions } from "@/lib/types/product";
import {
  getProductAvailability,
  getFilterOptions,
  getFilteredProductAvailability,
  deleteProductAvailability,
} from "../../lib/api/products";
import { useWebSocketContext,WebSocketMessage } from "@/context/websocket-context";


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
    render: (item) =>
      item.offeringMode ? (OFFERING_MODE_LABELS[item.offeringMode] ?? item.offeringMode) : "—",
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) =>
      item.offeringMode ? (OFFERING_MODE_BADGE_CONFIG[item.offeringMode]?.className ?? "") : "",
    getBadgeVariant: (item) =>
      item.offeringMode ? OFFERING_MODE_BADGE_CONFIG[item.offeringMode]?.variant : undefined,
  },
];

export default function AvailabilityPage() {
  const router = useRouter();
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

  const [refetchTrigger, setRefetchTrigger] = useState(0);


  useEffect(() => {
    async function loadData() {
      try {
        const [availabilityData, options] = await Promise.all([
          getProductAvailability(),
          getFilterOptions(),
        ]);
        setAvailability(availabilityData);
        setFilterOptions(options);
      } catch (error) {
        toast.error("Failed to load availability", {
          description: error instanceof Error ? error.message : "Something went wrong.",
        });
      }
    }

    loadData();
  }, []);

    useEffect(() => {
    if (refetchTrigger > 0) {
      getProductAvailability()
        .then(setAvailability)
        .catch((error) => {
          console.error(error);
          toast.error("Failed to refresh availability");
        });
    }
  }, [refetchTrigger]);

   const handleAvailabilityWebSocketUpdate = useCallback((message: WebSocketMessage) => {
    console.log("Availability-related update from WebSocket:", message);

    if (message.eventType === "UPDATE") {
      toast.info("A product was updated");
    } else if (message.eventType === "CREATE") {
      toast.success("A new product was created");
    } else if (message.eventType === "DELETE") {
      toast.info("A product was deleted");
    }
    setRefetchTrigger((prev) => prev + 1);
  }, []);
  useWebSocketContext(["PRODUCT", "DEPOT"], handleAvailabilityWebSocketUpdate, true);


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
          itemName={item.productName}
          onConfirm={() => handleDeleteAvailability(item.productId, item.depotId)}
          onView={() => handleViewAvailability(item)}
          onEdit={() => handleEditAvailability(item)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Availability"
        description="View where products are available, their depot, stock quantity, and offering mode."
        actions={
          <Button
            className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            onClick={() => router.push("/availability/create")}
          >
            <Plus size={14} strokeWidth={2.5} />
            Assign to Depot
          </Button>
        }
      />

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
              <AvailabilityCard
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
