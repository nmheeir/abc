'use client';

import type { CartItem } from '@/api/schemas/cart/cart.schema';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatPrice } from '@/libs/utils';

export function CartSummary({
  activeTab,
  digitalItems,
  physicalItems,
  isPayment = false,
}: {
  activeTab: 'digital' | 'physical';
  digitalItems: CartItem[];
  physicalItems: CartItem[];
  isPayment?: boolean;
}) {
  const router = useRouter();
  const isDigital = activeTab === 'digital';
  const items = isDigital ? digitalItems : physicalItems;
  const count = useMemo(
    () => items.reduce((acc, it) => acc + it.quantity, 0),
    [items],
  );
  const total = useMemo(
    () => items.reduce((acc, it) => acc + Number(it.price) * it.quantity, 0),
    [items],
  );

  if (count === 0) {
    return null;
  }

  return (
    <div className="mx-6 my-6 flex justify-end">
      <div className="w-full max-w-md space-y-3">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Sản phẩm</span>
          <span>{count}</span>
        </div>
        {isDigital ? (
          <div className=""></div>
        ) : (
          <>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Vận chuyển</span>
              <span>Tính khi thanh toán</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Thuế</span>
              <span>Tính khi thanh toán</span>
            </div>
          </>
        )}
        <Separator />
        <div className="flex justify-between text-base font-semibold">
          <span>
            {isDigital ? 'Tổng sản phẩm số' : 'Tổng sản phẩm vật lý'}
          </span>
          <span>{formatPrice(total)}</span>
        </div>
        {!isPayment && (
          <Button
            onClick={() => {
              router.push(`/checkout/payment?type=${activeTab}`);
            }}
          >
            Tiếp tục thanh toán
          </Button>
        )}
      </div>
    </div>
  );
}
