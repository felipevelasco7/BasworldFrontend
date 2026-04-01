import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";

export default function ProductsPage() {
  return (
    <div className="flex flex-col">
    <div className="flex w-full items-start justify-between">
      <div>
        <h1 className="text-[22px] font-bold leading-tight text-foreground">Products</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Create and manage cross-sell products. Use Availability, Pricing, and Eligibility Rules to
          configure each product.
        </p>
      </div> 
        <Button asChild className="h-7.75 gap-1.5 px-3 text-[13px] font-bold">
        <Link href="/products/create">
          <Plus size={14} strokeWidth={2.5} />
          Create Product
        </Link>
        </Button>
        </div>
      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cross-Selling Product</TableHead>
              <TableHead>Category</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell> Thing </TableCell>
              <TableCell> Category Thing</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      </div>

  );
}
