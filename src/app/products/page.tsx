"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ViewProducts from "../../components/shared/datatable";
import SearchFilter from "../../components/shared/productfilter";
import { Product } from "@/lib/types/product";
import { Column } from "../../components/shared/datatable";
import { getProducts, getFilteredProducts } from "../../lib/api/products";
//TODO: Add the badges and make the filtering work.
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
  },
  {
    header: "Status",
    key: "status",
    render: (item: Product) => item.status,
    filterable: true,
  },
];

const [filters, setFilters] = useState<Record<string, string>>({});

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const hasFilters = Object.values(filters).some((value) => value !== "");

    if (!hasFilters) {
      getProducts()
        .then((data) => setProducts(data))
        .catch((error) => console.error(error));
      return;
    }

    getFilteredProducts(filters)
      .then((data) => setProducts(data))
      .catch((error) => console.error(error));
  }, [filters]);

  const filterableColumns = productColumns.filter((column) => column.filterable);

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
        columns={productColumns}
        data={products}
        filters={filters}
        onFiltersChange={setFilters}
      />

      <ViewProducts data={products} columns={productColumns} />
    </div>
  );
}
