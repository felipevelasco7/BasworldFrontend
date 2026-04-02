import { Combobox } from "@base-ui/react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";

export default function SearchFilter() {
  return (
    <div className="bg-white border rounded-md p-4">
      <InputGroup>
        <InputGroupInput placeholder="Search by Product Name" />
        <InputGroupAddon></InputGroupAddon>
      </InputGroup>
      combobox should render according to the items that render on table
    </div>
  );
}
