import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import apiClient from '@/api/common/client';
import { ApiResponse } from '../types';

type Variables = {
  product_id: string;
  variant_name: string;
  sku: string;
  cost_price: number;
  price: number;
  quantity: number;
  other_attributes: Record<string, any>;
  main_image: File;
  gallery_images: File[];
  digital_keys_csv: File; // sửa lại tên đúng
};

type Response = ApiResponse<any>;

export const useVariantNewDigital = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) => {
    const formData = new FormData();
    formData.append('product_id', variables.product_id);
    formData.append('variant_name', variables.variant_name);
    formData.append('sku', variables.sku);
    formData.append('cost_price', String(variables.cost_price));
    formData.append('price', String(variables.price));
    formData.append('quantity', String(variables.quantity));
    formData.append('other_attributes', JSON.stringify(variables.other_attributes || {}));

    formData.append('main_image', variables.main_image);
    variables.gallery_images.forEach((file) => {
      formData.append('gallery_images', file);
    });
    formData.append('digital_keys_csv', variables.digital_keys_csv);

    // 🚨 Debug: log tất cả key-value trong FormData
    for (const [key, value] of formData.entries()) {
      console.log(key, value);
    }


    return apiClient({
      url: 'product-variants/digital',
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }).then((response) => response.data);
  },
});
