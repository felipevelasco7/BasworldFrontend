"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {Sheet,  SheetClose,  SheetContent,  SheetHeader,  SheetTitle,} from "@/components/ui/sheet";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { ProductDetailsCard } from "@/components/products/product-details-card";
import { Product, ProductStatus, ProductType, FilterOptions } from "@/lib/types/product";
import {
  getProducts,
  getFilteredProducts,
  getFilterOptions,
  deleteProduct,
  getProductById,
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
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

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

  const handleRowClick = async (product: Product) => {
    try {
      setIsLoadingDetails(true);
      const fullProduct = await getProductById(String(product.id));
      setSelectedProduct(fullProduct);
      setIsSheetOpen(true);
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
      setIsSheetOpen(false);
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
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-destructive opacity-0 transition-opacity hover:bg-destructive/10 group-hover:opacity-100"
              aria-label={`Delete ${item.name}`}
              title="Delete product"
              onClick={(e) => {
                e.stopPropagation();
                setDeletingId(item.id);
              }}
            >
              <Trash2 size={14} />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete product?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {item.name}? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeletingId(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={isDeleting && deletingId === item.id}
                onClick={() => handleDeleteProduct(item.id)}
              >
                {isDeleting && deletingId === item.id ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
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

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Product Details</SheetTitle>
            <SheetClose />
          </SheetHeader>
          {isLoadingDetails ? (
            <div className="mt-4 text-center text-muted-foreground">Loading...</div>
          ) : selectedProduct ? (
            <div className="mt-6">
              <ProductDetailsCard product={selectedProduct} />
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}