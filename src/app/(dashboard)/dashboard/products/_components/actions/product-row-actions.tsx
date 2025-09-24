import { Product } from "@/api/schemas/product/product.schema";
import { Icons } from "@/components/icons";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ProductRowActionToggleItem } from "./product-row-action-toggle";

export function ProductRowAction ( { item }: { item: Product } ) {
  return (
<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <Icons.ellipsisVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <ProductRowActionToggleItem item={item} />
      </DropdownMenuContent>
    </DropdownMenu>
  )

}