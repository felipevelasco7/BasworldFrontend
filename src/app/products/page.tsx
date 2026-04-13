"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { DeleteProductAction } from "../../components/shared/delete-product-action";
import { Product, ProductStatus, ProductType, FilterOptions } from "@/lib/types/product";
import {
  getProducts,
  getFilteredProducts,
  getFilterOptions,
  deleteProduct,
} from "../../lib/api/products";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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

//colors of badges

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
    className: "bg-status-draft-subtle text-status-draft",
  },
  ARCHIVED: {
    variant: "outline",
  },
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    productTypes: [],
    statuses: [],
  });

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

  const handleFiltersChange = async (newFilters: Record<string, string>) => {
    setFilters(newFilters);

    try {
      const data = await getFilteredProducts(newFilters);
      setProducts(data);
    } catch (error) {
      console.error(error);
    }
  };

  async function handleDeleteProduct(id: number) {
    try {
      await deleteProduct(String(id));
      setProducts((prev) => prev.filter((product) => product.id !== id));
      toast.success("Product deleted");
    } catch (error) {
      toast.error("Failed to delete product", {
        description: error instanceof Error ? error.message : "Something went wrong.",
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
        <DeleteProductAction
          productName={item.name}
          onConfirm={() => handleDeleteProduct(item.id)}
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
      />

      <ViewProducts
        data={products}
        columns={columnsWithActions}
        getRowClassName={(item) =>
          `group ${item.status === "ARCHIVED" ? "opacity-50 bg-muted/50" : ""}`
        }
        onRowClick={handleRowClick}
      />

      <Dialog open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          {isLoadingDetails ? (
            <div className="mt-4 text-center text-muted-foreground">Loading...</div>
          ) : selectedProduct ? (
            <div className="mt-4">
              <ProductDetailsCard product={selectedProduct} />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
