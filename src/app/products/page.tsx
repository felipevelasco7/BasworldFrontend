"use client";
import Link from "next/link";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, X } from "lucide-react";
import { toast } from "sonner";
import ViewProducts, { Column } from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { DeleteProductAction } from "../../components/shared/delete-product-action";
import { ProductDetailsCard } from "@/components/products/product-details-card";
import { Product, ProductStatus, ProductType, FilterOptions } from "@/lib/types/product";
import {
  getProducts,
  getFilteredProducts,
  getFilterOptions,
  deleteProduct,
  getProductById,
} from "../../lib/api/products";

type PageState = {
  products: Product[];
  filterOptions: FilterOptions;
  filters: Record<string, string>;
  isLoading: boolean;
  selectedProduct: Product | null;
  isLoadingDetails: boolean;
  isEditMode: boolean;
};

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

function useDebounce<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

export default function ProductsPage() {
  const [state, setState] = useState<PageState>({
    products: [],
    filterOptions: {
      productTypes: [],
      statuses: [],
    },
    filters: {},
    isLoading: true,
    selectedProduct: null,
    isLoadingDetails: false,
    isEditMode: false,
  });
  const debouncedSearchTerm = useDebounce(state.filters.search || "", 300);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    Promise.all([getProducts(), getFilterOptions()])
      .then(([products, filterOptions]) => {
        setState((prev) => ({ ...prev, products, filterOptions, isLoading: false }));
      })
      .catch((error) => {
        toast.error("Failed to load products");
        console.error(error);
        setState((prev) => ({ ...prev, isLoading: false }));
      });
  }, []);

  useEffect(() => {
    const fetchFiltered = async () => {
      try {
        // Cancel previous request
        abortControllerRef.current?.abort();
        abortControllerRef.current = new AbortController();

        const hasFilters = Object.keys(state.filters).length > 0;
        const data = hasFilters ? await getFilteredProducts(state.filters) : await getProducts();

        setState((prev) => ({ ...prev, products: data }));
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error(error);
          toast.error("Failed to filter products");
        }
      }
    };

    fetchFiltered();
  }, [
    debouncedSearchTerm,
    state.filters.categoryName,
    state.filters.subcategoryName,
    state.filters.productType,
    state.filters.status,
  ]);

  const handleFiltersChange = useCallback((newFilters: Record<string, string>) => {
    setState((prev) => ({ ...prev, filters: newFilters }));
  }, []);

  const handleSearchChange = useCallback(
    (searchTerm: string) => {
      if (!searchTerm) {
        const updatedFilters = { ...state.filters };
        delete updatedFilters.search;
        setState((prev) => ({ ...prev, filters: updatedFilters }));
        return;
      }
      setState((prev) => ({
        ...prev,
        filters: { ...prev.filters, search: searchTerm },
      }));
    },
    [state.filters],
  );

  const handleRowClick = useCallback(async (product: Product) => {
    try {
      setState((prev) => ({ ...prev, isLoadingDetails: true }));
      const fullProduct = await getProductById(String(product.id));
      setState((prev) => ({
        ...prev,
        selectedProduct: fullProduct,
        isLoadingDetails: false,
        isEditMode: false,
      }));
    } catch (error) {
      toast.error("Failed to load product details");
      console.error(error);
      setState((prev) => ({ ...prev, isLoadingDetails: false }));
    }
  }, []);

  const handleDeleteProduct = useCallback(async (id: number) => {
    try {
      await deleteProduct(String(id));
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((product) => product.id !== id),
        selectedProduct: null,
      }));
      toast.success("Product deleted");
    } catch (error) {
      toast.error("Failed to delete product", {
        description: error instanceof Error ? error.message : "Something went wrong.",
      });
    }
  }, []);

  const handleEditClick = useCallback(async (product: Product) => {
    try {
      setState((prev) => ({ ...prev, isLoadingDetails: true }));
      const fullProduct = await getProductById(String(product.id));
      setState((prev) => ({
        ...prev,
        selectedProduct: fullProduct,
        isLoadingDetails: false,
        isEditMode: true, // ← Edit mode directly
      }));
    } catch (error) {
      toast.error("Failed to load product details");
      console.error(error);
      setState((prev) => ({ ...prev, isLoadingDetails: false }));
    }
  }, []);

  const productColumns: Column<Product>[] = useMemo(
    () => [
      {
        header: "Product Name",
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
      // {
      //   header: "Category",
      //   key: "categoryName",
      //   render: (item: Product) => item.categoryName,
      //   filterable: true,
      // },
      // {
      //   header: "Subcategory",
      //   key: "subcategoryName",
      //   render: (item: Product) => item.subcategoryName,
      //   filterable: true,
      // },
      {
        header: "Status",
        key: "status",
        render: (item: Product) => item.status,
        filterable: true,
        displayType: "badge",
        getBadgeClassName: (item) => STATUS_BADGE_CONFIG[item.status].className ?? "",
        getBadgeVariant: (item) => STATUS_BADGE_CONFIG[item.status].variant,
      },
    ],
    [],
  );

  const columnsWithActions: Column<Product>[] = useMemo(
    () => [
      ...productColumns,
      {
        header: "",
        key: "id",
        filterable: false,
        render: (item: Product) => (
          <div className="flex gap-2 ml-auto" onClick={(e) => e.stopPropagation()}>
            <button
              type="button" 
              onClick={(e) => {
                e.stopPropagation();
                handleEditClick(item);
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md opacity-60 hover:opacity-100 hover:text-foreground transition cursor-pointer"
              aria-label={`Edit ${item.name}`}
              title="Edit product"
            >
              <Pencil size={14} />
            </button>
            <DeleteProductAction
              productName={item.name}
              onConfirm={() => handleDeleteProduct(item.id)}
            />
          </div>
        ),
      },
    ],
    [productColumns, handleEditClick, handleDeleteProduct],
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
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

      {/* Filters */}
      <SearchFilter
        columns={columnsWithActions}
        filters={state.filters}
        filterOptions={state.filterOptions}
        onFiltersChange={handleFiltersChange}
        onSearchChange={handleSearchChange}
      />

      {/* Table */}
      <ViewProducts
        data={state.products}
        columns={columnsWithActions}
        getRowClassName={(item) =>
          `group ${item.status === "ARCHIVED" ? "opacity-50 bg-muted/50" : ""}`
        }
        onRowClick={handleRowClick}
      />

      {/* Product Details Modal */}
      {state.selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setState((prev) => ({ ...prev, selectedProduct: null }))}
        >
          <div className="relative w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="max-h-[90vh] overflow-y-auto">
              {state.isLoadingDetails ? (
                <div className="text-center text-muted-foreground">Loading...</div>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setState((prev) => ({ ...prev, selectedProduct: null }))}
                    className="absolute top-2 right-2 rounded-full bg-muted p-1 text-muted-foreground hover:bg-muted/80"
                    aria-label="Close details"
                  >
                    <X size={20} />
                  </button>
                  <ProductDetailsCard
                    product={state.selectedProduct}
                    filterOptions={state.filterOptions}
                    initialEditMode={state.isEditMode}
                    onUpdated={() => {
                      getProducts()
                        .then((products) => setState((prev) => ({ ...prev, products })))
                        .catch(console.error);
                      getProductById(String(state.selectedProduct!.id))
                        .then((product) =>
                          setState((prev) => ({ ...prev, selectedProduct: product })),
                        )
                        .catch(console.error);
                    }}
                    onDeleted={() => {
                      setState((prev) => ({
                        ...prev,
                        selectedProduct: null,
                        products: prev.products.filter((p) => p.id !== state.selectedProduct?.id),
                      }));
                      toast.success("Product deleted");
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
