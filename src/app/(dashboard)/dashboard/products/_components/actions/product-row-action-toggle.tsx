import { Product, ProductStatus } from "@/api/schemas/product/product.schema";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useProductUpdateStatus } from "@/api/products/use-product-update-status";
import { AxiosError } from "axios";

type ProductRowActionToggleItemProps = {
  item: Product;
};

export function ProductRowActionToggleItem({ item }: ProductRowActionToggleItemProps) {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useProductUpdateStatus();

  const isActive = item.status === ProductStatus.ACTIVE;

  const handleToggle = async () => {
    try {
      await mutateAsync({
        productId: item.id,
        status: isActive ? ProductStatus.INACTIVE : ProductStatus.ACTIVE,
      });
      toast.success(
        isActive
          ? "Sản phẩm đã được vô hiệu hóa"
          : "Sản phẩm đã được kích hoạt"
      );
      queryClient.invalidateQueries({ queryKey: ["products"] });
    } catch (error) {
      console.error(error);
      const message =
        (error as AxiosError<{ message?: string }>)?.response?.data?.message ??
        "Có lỗi xảy ra khi cập nhật trạng thái sản phẩm";
      toast.error(message);
    }
  };

  return (
    <DropdownMenuItem
      onClick={handleToggle}
      disabled={isPending}
      className={isActive ? "text-red-600" : "text-green-600"}
    >
      {isActive ? (
        <>
          <XCircle className="mr-2 h-4 w-4" />
          Vô hiệu hóa
        </>
      ) : (
        <>
          <CheckCircle className="mr-2 h-4 w-4" />
          Kích hoạt
        </>
      )}
    </DropdownMenuItem>
  );
}
