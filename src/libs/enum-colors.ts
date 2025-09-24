import { Product, ProductType } from "@/api/schemas/product/product.schema";
import { Refund } from "@/api/schemas/refund/refund.schema";

export const orderStatusColor: Record<string, string> = {
  PENDING_CONFIRMATION:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  PENDING_PAYMENT:
    "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  PAID: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  CONFIRMED: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
  SHIPPED: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  DELIVERED: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
  COMPLETED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  CANCELED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  FAILED: "bg-red-200 text-red-900 dark:bg-red-950 dark:text-red-200",
  RETURNED: "bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
};

export const paymentMethodColor = {
  MOMO_WALLET:
    "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
  COD: "bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200",
};

export const productTypeColor: Record<ProductType, string> = {
  [ProductType.CARD_PHYSICAL]:
    "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  [ProductType.CARD_DIGITAL_KEY]:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  [ProductType.DEVICE]:
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
};

export const refundStatusColor: Record<Refund["status"], string> = {
  PENDING: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  APPROVED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  REFUNDED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};

export const productStatusColor: Record<Product["status"], string> = {
  INACTIVE: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  ACTIVE: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
};
