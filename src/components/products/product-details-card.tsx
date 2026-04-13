import type { Product } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Pencil } from "lucide-react";

interface ProductDetailsCardProps {
  product: Product;
}

function formatDate(date: string | number) {
  if (!date) {
    return "-";
  }
  try {
    const dateObj = typeof date === "string" ? new Date(date) : new Date(date);
    if (isNaN(dateObj.getTime())) {
      return "Invalid date";
    }
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    }).format(dateObj);
  } catch {
    return "Invalid date";
  }
}

export function ProductDetailsCard({ product }: ProductDetailsCardProps) {
  return (
    <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted-foreground">Product details</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{product.name}</h1>
        </div>

        <div className="flex gap-2 items-center shrink-0 ">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {product.status}
          </span>

          <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
            <Link href={`/products/edit/${product.id}`}>
              <Pencil size={10} />
              Edit
            </Link>
          </Button>
          <span className="rounded-full px-3 py-1 text-xs font-semibold text-secondary-foreground"></span>
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <div className="grid grid-cols-3 items-start gap-4 py-3 border-b border-border last:border-b-0">
          <p className="text-sm font-semibold text-muted-foreground">Description</p>
          <p className="col-span-2 text-sm text-foreground">
            {product.description || "No description"}
          </p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3 border-b border-border last:border-b-0">
          <p className="text-sm font-semibold text-muted-foreground">Category</p>
          <p className="col-span-2 text-sm text-foreground">{product.category ?? "No category"}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3 border-b border-border last:border-b-0">
          <p className="text-sm font-semibold text-muted-foreground">Product type</p>
          <p className="col-span-2 text-sm text-foreground">{product.productType ?? "No type"}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3 border-b border-border last:border-b-0">
          <p className="text-sm font-semibold text-muted-foreground">Created at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(product.createdAt)}</p>
        </div>

        <div className="grid grid-cols-3 items-start gap-4 py-3">
          <p className="text-sm font-semibold text-muted-foreground">Updated at</p>
          <p className="col-span-2 text-sm text-foreground">{formatDate(product.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}
