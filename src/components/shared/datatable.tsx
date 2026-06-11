/**
 * DataTable / Column
 *
 * Generic data table used on all list/management pages.
 * Accepts a typed Column definition array and renders rows with optional badge cells,
 * row click handlers, and per-row className overrides.
 *
 * ── Column<T> ────────────────────────────────────────────────────────────────
 *   header           — column heading text
 *   key              — keyof T used internally; must be unique per column array
 *   render           — optional custom cell renderer; if omitted, falls back to item[key]
 *   filterable       — whether SearchFilter generates a filter dropdown for this column
 *   displayType      — "badge" renders the cell value inside a styled Badge
 *   getBadgeVariant  — (item) => variant string; used when displayType="badge"
 *   getBadgeClassName — (item) => className string; used when displayType="badge"
 *
 * ── DataTable props ───────────────────────────────────────────────────────────
 *   data            — array of typed items to display
 *   columns         — Column<T>[] array (typically includes a DatatableActions column last)
 *   getRowClassName — optional (item) => string for per-row classes (e.g. opacity for archived)
 *   onRowClick      — optional; makes rows clickable with hover style
 *
 * Usage:
 *   const columns: Column<Product>[] = [
 *     { header: "Name", key: "name", render: (p) => p.name, filterable: false },
 *     { header: "Status", key: "status", render: (p) => PRODUCT_STATUS_LABELS[p.status],
 *       filterable: true, displayType: "badge",
 *       getBadgeVariant: (p) => PRODUCT_STATUS_CONFIG[p.status].variant,
 *       getBadgeClassName: (p) => PRODUCT_STATUS_CONFIG[p.status].className ?? "" },
 *     { header: "", key: "id", filterable: false,
 *       render: (p) => <DatatableActions itemName={p.name} onConfirm={...} /> },
 *   ];
 *   <DataTable data={products} columns={columns} />
 *
 * Used by:
 *   - src/app/products/page.tsx
 *   - src/app/availability/page.tsx
 *   - src/app/depots/page.tsx
 *   - src/app/categories/page.tsx
 */
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export type Column<T> = {
  header: string;
  key: keyof T;
  render?: (item: T) => React.ReactNode;
  filterable: boolean;
  displayType?: "badge";
  getBadgeClassName?: (item: T) => string;
  getBadgeVariant?: (item: T) => "default" | "secondary" | "destructive" | "outline" | undefined;
};

type ViewProductsProps<T> = {
  data: T[];
  columns: Column<T>[];
  getRowClassName?: (item: T) => string;
  onRowClick?: (item: T) => void;
};

function renderCell<T>(column: Column<T>, item: T) {
  const value = column.render?.(item);

  if (column.displayType === "badge") {
    const text =
      typeof value === "string"
        ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
        : value;

    return (
      <Badge
        variant={column.getBadgeVariant?.(item) ?? "outline"}
        className={column.getBadgeClassName?.(item) ?? ""}
      >
        {text}
      </Badge>
    );
  }

  return value;
}

export default function DataTable<T>({
  data,
  columns,
  getRowClassName,
  onRowClick,
}: ViewProductsProps<T>) {
  return (
    <div className="border rounded-md bg-card">
      <Table>
        <TableHeader className="bg-background">
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header} className="px-4">
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item, index) => (
            <TableRow
              key={index}
              className={`${getRowClassName?.(item)} ${onRowClick ? "cursor-pointer hover:bg-muted/50" : ""}`}
              onClick={() => onRowClick?.(item)}
            >
              {columns.map((column) => (
                <TableCell key={column.header} className="px-4">
                  {renderCell(column, item)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
