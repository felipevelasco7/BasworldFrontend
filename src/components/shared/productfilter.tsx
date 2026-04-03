import { Combobox } from "@base-ui/react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { SearchIcon } from "lucide-react";



export default function SearchFilter() {
  return (
    <div className="bg-white border rounded-md p-4">
      <InputGroup>
        <InputGroupInput placeholder="Search by Product Name" />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>
      
    </div>
  );
}
