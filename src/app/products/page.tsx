"use client";
import { useCallback, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import ViewProducts, { Column } from "@/components/shared/datatable";
import SearchFilter from "@/components/shared/productfilter";
import { DatatableActions } from "@/components/shared/datatable-actions";
import { ProductCard } from "@/app/products/_components/product-card";
import {
  Product,
  FilterOptions,
  PRODUCT_TYPE_LABELS,
  PRODUCT_STATUS_LABELS,
  PRODUCT_TYPE_CONFIG,
  PRODUCT_STATUS_CONFIG,
} from "@/lib/types/product";
import {
  getProducts,
  getFilteredProducts,
  getFilterOptions,
  deleteProduct,
  getProductById,
} from "@/lib/api/products";
import { PageHeader } from "@/components/shared/page-header";
import { useWebSocketContext, WebSocketMessage } from "@/context/websocket-context";

const productColumns: Column<Product>[] = [
  {
    header: "Product Name",
    render: (item: Product) => item.name,
    key: "name",
    filterable: false,
  },
  {
    header: "Type",
    key: "productType",
    render: (item: Product) => PRODUCT_TYPE_LABELS[item.productType] ?? item.productType,
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) => PRODUCT_TYPE_CONFIG[item.productType].className ?? "",
    getBadgeVariant: (item) => PRODUCT_TYPE_CONFIG[item.productType].variant,
  },
  {
    header: "Status",
    key: "status",
    render: (item: Product) => PRODUCT_STATUS_LABELS[item.status] ?? item.status,
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) => PRODUCT_STATUS_CONFIG[item.status].className ?? "",
    getBadgeVariant: (item) => PRODUCT_STATUS_CONFIG[item.status].variant,
  },
];

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    statuses: [],
    productTypes: [],
    depots: [],
    availability: [],
    offeringModes: [],
  });
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductEditing, setIsProductEditing] = useState(false);
  const [openInEditMode, setOpenInEditMode] = useState(false);

  const [refetchTrigger, setRefetchTrigger] = useState(0);

  useEffect(() => {
    async function loadData() {
      try {
        const [data, options] = await Promise.all([getProducts(), getFilterOptions()]);
        setProducts(data);
        setFilterOptions(options);
      } catch (error) {
        toast.error("Failed to load products");
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (refetchTrigger > 0) {
      getProducts()
        .then(setProducts)
        .catch((error) => {
          toast.error("Failed to refresh products");
        });
    }
  }, [refetchTrigger]);

  const handleProductWebSocketUpdate = useCallback((message: WebSocketMessage) => {
    if (message.eventType === "UPDATE") {
      toast.info("A product was updated");
    } else if (message.eventType === "CREATE") {
      toast.success("A new product was created");
    } else if (message.eventType === "DELETE") {
      toast.info("A product was deleted");
    }
    setRefetchTrigger((prev) => prev + 1);
  }, []);

  useWebSocketContext("PRODUCT", handleProductWebSocketUpdate, true);

  const handleViewProduct = async (product: Product) => {
    try {
      setOpenInEditMode(false);
      setIsProductEditing(false);
      const fullProduct = await getProductById(String(product.id));
      setSelectedProduct(fullProduct);
    } catch (error) {
      toast.error("Failed to load product details");
    }
  };

  const handleEditProduct = async (product: Product) => {
    try {
      setOpenInEditMode(true);
      setIsProductEditing(true);
      const fullProduct = await getProductById(String(product.id));
      setSelectedProduct(fullProduct);
    } catch (error) {
      toast.error("Failed to load product details");
    }
  };

  const handleFiltersChange = async (newFilters: Record<string, string>) => {
    setFilters(newFilters);

    try {
      const { search, ...apiFilters } = newFilters;
      const hasApiFilters = Object.keys(apiFilters).length > 0;
      const data = hasApiFilters ? await getFilteredProducts(apiFilters) : await getProducts();

      const filtered = search
        ? data.filter((p: Product) => p.name.toLowerCase().includes(search.toLowerCase()))
        : data;

      setProducts(filtered);
    } catch (error) {
      toast.error("Failed to filter products");
    }
  };

  async function handleDeleteProduct(id: number) {
    try {
      await deleteProduct(String(id));
      setProducts((prev) => prev.filter((product) => product.id !== id));
      toast.success("Product deleted");
      setSelectedProduct(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const isConstraintViolation =
        message.includes("constraint") ||
        message.includes("Referential integrity") ||
        message.includes("FOREIGN KEY");

      toast.error("Cannot delete product", {
        description: isConstraintViolation
          ? "This product has linked availability records. Remove them first before deleting the product."
          : "Something went wrong. Please try again.",
      });
    }
  }

  const columnsWithActions: Column<Product>[] = [
    ...productColumns,
    {
      header: "",
      key: "id",
      filterable: false,
      render: (item: Product) => (
        <DatatableActions
          itemName={item.name}
          onConfirm={() => handleDeleteProduct(item.id)}
          onView={() => handleViewProduct(item)}
          onEdit={() => handleEditProduct(item)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Products"
        description="Create and manage cross-sell products. Use Availability, Pricing, and Eligibility Rules to configure each product."
        actions={
          <Button
            className="h-7.75 gap-1.5 px-3 text-[13px] font-bold"
            onClick={() => router.push("/products/create")}
          >
            <Plus size={14} strokeWidth={2.5} />
            Create Product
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
          if (term) updated.search = term;
          else delete updated.search;
          handleFiltersChange(updated);
        }}
      />

      <ViewProducts
        data={products}
        columns={columnsWithActions}
        getRowClassName={(item) =>
          `group ${item.status === "ARCHIVED" ? "opacity-50 bg-muted/50" : ""}`
        }
      />

      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isProductEditing) setSelectedProduct(null);
          }}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
              <ProductCard
                product={selectedProduct}
                filterOptions={filterOptions}
                onEditingChange={setIsProductEditing}
                initialEditing={openInEditMode}
                onClose={() => setSelectedProduct(null)}
                onUpdated={async () => {
                  try {
                    const [allProducts, fresh] = await Promise.all([
                      getProducts(),
                      getProductById(String(selectedProduct.id)),
                    ]);
                    setProducts(allProducts);
                    setSelectedProduct(fresh);
                  } catch (error) {
                    toast.error("Failed to refresh product");
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
