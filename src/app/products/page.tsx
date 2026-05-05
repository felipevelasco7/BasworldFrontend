"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { DatatableActions } from "../../components/shared/datatable-actions";
import { ProductDetailsCard } from "@/components/products/product-details-card";
import { Product, ProductStatus, ProductType, FilterOptions } from "@/lib/types/product";
import {
  getProducts,
  getFilteredProducts,
  getFilterOptions,
  deleteProduct,
  getProductById,
} from "../../lib/api/products";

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
    render: (item: Product) => item.productType,
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) => TYPE_BADGE_CONFIG[item.productType].className ?? "",
    getBadgeVariant: (item) => TYPE_BADGE_CONFIG[item.productType].variant,
  },
  {
    header: "Status",
    key: "status",
    render: (item: Product) => item.status,
    filterable: true,
    displayType: "badge",
    getBadgeClassName: (item) => STATUS_BADGE_CONFIG[item.status].className ?? "",
    getBadgeVariant: (item) => STATUS_BADGE_CONFIG[item.status].variant,
  },
];

const TYPE_BADGE_CONFIG: Record<
  ProductType,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  PHYSICAL: { variant: "outline" },
  SERVICE: { variant: "outline" },
  DOCUMENT: { variant: "outline" },
};

const STATUS_BADGE_CONFIG: Record<
  ProductStatus,
  {
    variant?: "default" | "secondary" | "destructive" | "outline";
    className?: string;
  }
> = {
  ACTIVE: {
    variant: "secondary",
  },
  DRAFT: {
    className: "border-none bg-status-draft-subtle text-status-draft",
  },
  ARCHIVED: {
    variant: "outline",
  },
};

export default function ProductsPage() {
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
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isProductEditing, setIsProductEditing] = useState(false);
  const [openInEditMode, setOpenInEditMode] = useState(false);

  useEffect(() => {
    getProducts()
      .then((data) => {
        setProducts(data);
      })
      .catch((error) => {
        console.error(error);
      });
    getFilterOptions()
      .then((data) => {
        setFilterOptions(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  const handleViewProduct = async (product: Product) => {
    try {
      setIsLoadingDetails(true);
      setOpenInEditMode(false);
      setIsProductEditing(false);
      const fullProduct = await getProductById(String(product.id));
      setSelectedProduct(fullProduct);
    } catch (error) {
      toast.error("Failed to load product details");
      console.error(error);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleEditProduct = async (product: Product) => {
    try {
      setIsLoadingDetails(true);
      setOpenInEditMode(true);
      setIsProductEditing(true);
      const fullProduct = await getProductById(String(product.id));
      setSelectedProduct(fullProduct);
    } catch (error) {
      toast.error("Failed to load product details");
      console.error(error);
    } finally {
      setIsLoadingDetails(false);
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
      console.error(error);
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
          productName={item.name}
          onConfirm={() => handleDeleteProduct(item.id)}
          onView={() => handleViewProduct(item)}
          onEdit={() => handleEditProduct(item)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex w-full items-start justify-between">
        <div>
          <h1 className="text-[22px] font-bold leading-tight text-foreground">Products</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Create and manage cross-sell products. Use Availability, Pricing, and Eligibility Rules
            to configure each product.
          </p>
        </div>
        <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
          <Link href="/products/create">
            <Plus size={14} strokeWidth={2.5} />
            Create Product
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
              {isLoadingDetails ? (
                <div className="text-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className={`absolute top-2 right-2 rounded-full bg-muted p-1 text-muted-foreground hover:bg-muted/80 ${isProductEditing ? "hidden" : ""}`}
                    aria-label="Close details"
                  >
                    <X size={20} />
                  </button>
                  <ProductDetailsCard
                    product={selectedProduct}
                    filterOptions={filterOptions}
                    onEditingChange={setIsProductEditing}
                    initialEditing={openInEditMode}
                    onUpdated={() => {
                      getProducts().then(setProducts).catch(console.error);
                      getProductById(String(selectedProduct.id))
                        .then(setSelectedProduct)
                        .catch(console.error);
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
