import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "../ui/badge";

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
    <div className="border rounded-md bg-white">
      <Table>
        <TableHeader className="bg-background">
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header} className="px-2">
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
                <TableCell key={column.header} className="px-2">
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
