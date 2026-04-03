import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import ViewProducts from "../../components/shared/datatable";
import { mockProducts } from "@/lib/mock/products";
import SearchFilter from "../../components/shared/productfilter";
import { Product } from "@/lib/types/product";

const productColumns = [
  {
    header: "Product Name",
    render: (item: Product) => item.name,
  },
  {
    header: "Category",
    render: (item: Product) => item.category,
  },
  {
    header: "Status",
    render: (item: Product) => item.status,
  },
];

export default function ProductsPage() {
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

      <SearchFilter />

      <ViewProducts data={mockProducts} columns={productColumns} />
    </div>
  );
}
