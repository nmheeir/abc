import CheckoutPaymentPageClient from "../_components/checkout-payment-page-client";
import CheckoutPaymentCallbackPageClient from "./_components/callback-page-client";

export const dynamic = 'force-dynamic';

export default function CheckoutPaymentCallbackPage() {
  return (
      <CheckoutPaymentCallbackPageClient />
      // <div>Checkout payment page</div>
  )
}
