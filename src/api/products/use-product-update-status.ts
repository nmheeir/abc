import type { AxiosError } from 'axios';
import { createMutation } from 'react-query-kit';

import apiClient from '@/api/common/client';

type Variables = {
  productId: string;
  status: 'ACTIVE' | 'INACTIVE'
};
type Response = {};

export const useProductUpdateStatus = createMutation<Response, Variables, AxiosError>({
  mutationFn: async (variables) =>
    apiClient({
      url: `products/status/${variables.productId}`,
      method: 'PATCH',
      data: {
        status: variables.status
      },
    }).then((response) => response.data)
});