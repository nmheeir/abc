import { Suspense } from 'react';
import CheckoutPaymentPageClient from "./_components/checkout-payment-page-client";

export default function CheckoutPaymentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CheckoutPaymentPageClient />
    </Suspense>
  );
}
