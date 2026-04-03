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
  render: (item: T) => React.ReactNode;
  filterable: boolean;
};

type ViewProductsProps<T> = {
  data: T[];
  columns: Column<T>[];
};

export default function DataTable<T>({ data, columns }: ViewProductsProps<T>) {
  return (
    <div className="bg-white border rounded-md p- ">
      <Table>
        <TableHeader className="bg-background">
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.header}>{column.header}</TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index}>
              {columns.map((column) => (
                <TableCell key={column.header}>{column.render(item)}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
