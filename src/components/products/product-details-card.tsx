import type { Product } from "@/lib/types/product";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
      <div className="flex items-start justify-between gap-4 mb-6">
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

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/3">Property</TableHead>
            <TableHead>Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell className="font-semibold text-muted-foreground">Description</TableCell>
            <TableCell>{product.description ?? "No description"}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-muted-foreground">Category</TableCell>
            <TableCell>{product.category ?? "No category"}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-muted-foreground">Product type</TableCell>
            <TableCell>{product.productType ?? "No product type"}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-muted-foreground">Created at</TableCell>
            <TableCell>{formatDate(product.createdAt)}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-semibold text-muted-foreground">Updated at</TableCell>
            <TableCell>{formatDate(product.updatedAt)}</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </section>
  );
}
