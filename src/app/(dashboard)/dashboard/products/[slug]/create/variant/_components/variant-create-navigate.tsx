'use client';

import { useProductDetail } from '@/api/products/use-detail-product';
import VariantCreateDigitalForm from './variant-digital-create-form';
import VariantCreatePhysicalForm from './variant-physical-create-form';

export function VariantCreateFormNavigate({ slug }: { slug: string }) {
  const { data, isLoading, error } = useProductDetail({
    variables: { id: slug },
  });

  if (isLoading) {
    return <div>Đang tải...</div>;
  }
  if (error) {
    return (
      <div>
        Lỗi:
        {error.message}
      </div>
    );
  }
  if (!data) {
    return <div>Không tìm thấy sản phẩm</div>;
  }

  const productType = data.data.product_type;

  if (productType === 'DEVICE' || productType === 'CARD_PHYSICAL') {
    return <VariantCreatePhysicalForm productId={slug}/>;
  }

  if (productType === 'CARD_DIGITAL_KEY') {
    return <VariantCreateDigitalForm productId={slug} />;
  }

  return (
    <div>
      Loại sản phẩm không được hỗ trợ:
      {productType}
    </div>
  );
}
