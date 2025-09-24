import type { Product } from '@/api/schemas/product/product.schema';
import {
  Building2,
  Calendar,
  Clock,
  Edit,
  ExternalLink,
  FileText,
  Hash,
  Search,
  Tag,
} from 'lucide-react';
import React, { useState } from 'react';
import { useBrands } from '@/api/brand/use-brand';
import { useCategories } from '@/api/category/use-categories';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { ProductInfoEdit } from './product-info-edit';
import { formatDate } from '@/libs/utils';
import { productStatusColor } from "@/libs/enum-colors";

type ProductInfoCardProps = {
  product: Product;
};

export default function ProductInfoCard({ product }: ProductInfoCardProps) {
  const [openEdit, setOpenEdit] = useState(false);
  const { data: brandsResponse } = useBrands();
  const { data: categoriesResponse } = useCategories();
  const brands = brandsResponse?.data.data ?? [];
  const categories = categoriesResponse?.data.data ?? [];
  const brand = brands.find((b) => b.id === product.brand_id);
  const category = categories.find((c) => c.id === product.category_id);

  return (
    <div className="mx-auto max-w-6xl p-4">
      <Card className="w-full dark:border-gray-700 dark:bg-gray-900">
        {/* Phần đầu */}
        <CardHeader>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {product.name}
              </h1>
              <div className="flex gap-2">
                <Badge className={productStatusColor[product.status]}>
                  {product.status}
                </Badge>
                <Badge
                  variant="outline"
                  className="border-blue-200 text-blue-700 dark:border-blue-800 dark:text-blue-300"
                >
                  {product.product_type}
                </Badge>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                className="p-2 transition-colors dark:hover:bg-gray-800"
                onClick={() => setOpenEdit(true)}
              >
                <Edit className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Hàng 1: Thông tin cơ bản */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Product ID */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Hash className="h-4 w-4" />
                <span className="text-sm font-medium">Mã sản phẩm:</span>
              </div>
              <p className="rounded border bg-gray-50 px-3 py-2 font-mono text-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                {product.id}
              </p>
            </div>

            {/* Danh mục */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Tag className="h-4 w-4" />
                <span className="text-sm font-medium">Danh mục:</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                  {category?.name ?? 'Chưa có danh mục'}
                </Badge>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {category?.slug ?? ''}
                </span>
              </div>
            </div>

            {/* Thương hiệu */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <Building2 className="h-4 w-4" />
                <span className="text-sm font-medium">Thương hiệu:</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-50 text-purple-700 dark:bg-purple-900 dark:text-purple-200">
                  {brand?.name}
                </Badge>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {brand?.slug}
                </span>
              </div>
            </div>
          </div>

          {/* Hàng 2: Mô tả */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
              <FileText className="h-4 w-4" />
              <span className="text-sm font-medium">Mô tả:</span>
            </div>
            <p className="rounded-lg border bg-gray-50 p-4 leading-relaxed text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
              {product.description}
            </p>
          </div>

          {/* Hàng 3: URL & Slug */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Slug */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                <ExternalLink className="h-4 w-4" />
                <span className="text-sm font-medium">Đường dẫn (Slug):</span>
              </div>
              <p className="rounded border bg-gray-50 px-3 py-2 font-mono text-sm text-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:text-blue-300">
                /{product.slug}
              </p>
            </div>

            {/* Thời gian tạo / cập nhật */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm font-medium">Ngày tạo:</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {formatDate(product.createdAt)}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm font-medium">Cập nhật lần cuối:</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    {formatDate(product.updatedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Hàng 4: SEO */}
          <div className="border-t pt-6 dark:border-gray-700">
            <div className="mb-4 flex items-center gap-2 text-gray-700 dark:text-gray-300">
              <Search className="h-5 w-5" />
              <h3 className="text-lg font-semibold">Thông tin SEO</h3>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* SEO Title */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <span className="text-sm font-medium">Tiêu đề SEO:</span>
                  <Badge variant="outline" className="text-xs dark:border-gray-700 dark:text-gray-300">
                    {product.seo_title.length} ký tự
                  </Badge>
                </div>
                <p className="rounded border-l-4 border-blue-200 bg-blue-50 p-3 text-sm text-gray-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
                  {product.seo_title}
                </p>
              </div>

              {/* SEO Description */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                  <span className="text-sm font-medium">Mô tả SEO:</span>
                  <Badge variant="outline" className="text-xs dark:border-gray-700 dark:text-gray-300">
                    {product.seo_description.length} ký tự
                  </Badge>
                </div>
                <p className="rounded border-l-4 border-green-200 bg-green-50 p-3 text-sm text-gray-700 dark:border-green-800 dark:bg-green-950 dark:text-green-200">
                  {product.seo_description}
                </p>
              </div>
            </div>
          </div>

          {/* Hàng 5: ID tham chiếu */}
          {(product.category_id || product.brand_id) && (
            <div className="border-t pt-4 dark:border-gray-700">
              <h4 className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400">
                ID tham chiếu
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {product.category_id && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>Category ID:</span>
                    <code className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800 dark:text-gray-300">
                      {product.category_id}
                    </code>
                  </div>
                )}
                {product.brand_id && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>Brand ID:</span>
                    <code className="rounded bg-gray-100 px-2 py-1 dark:bg-gray-800 dark:text-gray-300">
                      {product.brand_id}
                    </code>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {openEdit && (
        <ProductInfoEdit
          open={openEdit}
          onOpenChangeAction={setOpenEdit}
          brands={brands}
          categories={categories}
          product={product}
        />
      )}
    </div>
  );
}
