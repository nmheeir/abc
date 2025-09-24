import { createMutation } from "react-query-kit";
import type { AxiosError } from "axios";
import apiClient from "@/api/common/client";
import type { ProductVariant } from "@/api/schemas/product/product-variant.schema";

type CreatePhysicalVariantVariables = {
  product_id: string;
  variant_name: string;
  sku: string;
  cost_price: number;
  price: number;
  quantity: number;
  other_attributes: Record<string, any>;
  color?: string;
  discount?: number;
  main_image?: File;
  gallery_images?: File[];
};

type Response = ProductVariant;

export const useCreatePhysicalVariant = createMutation<
  Response,
  CreatePhysicalVariantVariables,
  AxiosError
>({
  mutationFn: async ({
    product_id,
    variant_name,
    sku,
    cost_price,
    price,
    quantity,
    other_attributes,
    color,
    discount,
    main_image,
    gallery_images,
  }) => {
    const formData = new FormData();

    formData.append("product_id", product_id);
    formData.append("variant_name", variant_name);
    formData.append("sku", sku);
    formData.append("cost_price", cost_price.toString());
    formData.append("price", price.toString());
    formData.append("quantity", quantity.toString());
    formData.append("other_attributes", JSON.stringify(other_attributes));

    if (color) formData.append("color", color);
    if (discount !== undefined) formData.append("discount", discount.toString());
    if (main_image) formData.append("main_image", main_image);
    if (gallery_images) {
      gallery_images.forEach((file) =>
        formData.append("gallery_images", file),
      );
    }

    const res = await apiClient.post(
      "/product-variants/physical",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );

    return res.data;
  },
});
