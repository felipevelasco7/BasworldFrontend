import type { Product } from "@/lib/types";

interface ProductDetailsCardProps {
  product: Product;
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-ES", {
    year: "numeric",
    month: "long",
    day: "2-digit",
  }).format(new Date(date));
}

export function ProductDetailsCard({ product }: ProductDetailsCardProps) {
  return (
    <section className="max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Product details</p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">{product.name}</h1>
        </div>

        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          {product.status}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground">Description</p>
          <p className="mt-1 text-sm text-foreground">{product.description}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">Category</p>
          <p className="mt-1 text-sm text-foreground">{product.category ?? "No category"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Product type</p>
          <p className="mt-1 text-sm text-foreground">{product.productType ?? "No product type"}</p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Created at</p>
          <p className="mt-1 text-sm text-foreground">{formatDate(product.createdAt)}</p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">Updated at</p>
          <p className="mt-1 text-sm text-foreground">{formatDate(product.updatedAt)}</p>
        </div>
      </div>
    </section>
  );
}