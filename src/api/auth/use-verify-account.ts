import type { AxiosError } from "axios";
import { createMutation } from "react-query-kit";

import apiClient from "@/api/common/client";
import { ApiResponse } from "../types";

type Variables = {
  email: string;
  code: string;
};
type Response = ApiResponse<any>;

export const useVerifyActiveAccount = createMutation<
  Response,
  Variables,
  AxiosError
>({
  mutationKey: ["auth/active-account-verify"],
  mutationFn: async (variables) => {
    const params = new URLSearchParams();
    params.set("email", variables.email);
    params.set("code", variables.code);

    const res = await apiClient.get<Response>(
      `auth/active-account-verify?${params.toString()}`
    );
    return res.data;
  },
});
