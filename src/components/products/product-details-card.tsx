import type { Product } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Pencil } from "lucide-react";

interface ProductDetailsCardProps {
  product: Product;
}

function formatDate(date: string | null | undefined) {
  if (!date) return "—";
  
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) {
    return "Invalid date";
  }
  
  return new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  }).format(dateObj);
}

export function ProductDetailsCard({ product }: ProductDetailsCardProps) {
  return (
    <section className="max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{product.name}</h1>
        </div>

        <div className="flex gap-2 items-center">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {product.status}
          </span>

          <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
            <Link href={`/products/edit/${product.id}`}>
              <Pencil size={10} />
              Edit Product
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground font-semibold">Description</p>
          <p className="mt-1 text-sm text-foreground">{product.description}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground font-semibold">Category</p>
          <p className="mt-1 text-sm text-foreground">{product.category ?? "No category"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-semibold">Product type</p>
          <p className="mt-1 text-sm text-foreground">{product.productType ?? "No product type"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-semibold">Created at</p>
          <p className="mt-1 text-sm text-foreground">{formatDate(product.createdAt)}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground font-semibold">Updated at</p>
          <p className="mt-1 text-sm text-foreground">{formatDate(product.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
