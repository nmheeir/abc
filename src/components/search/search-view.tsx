'use client';

import React from 'react';
import { Breadcrumbs } from '../breadcrumbs';
import FacetsDesktop from '../filters/facets-desktop';
import SearchToolbar from './search-toolbar';
import ProductListingPage from "@/app/(lobby)/search/_components/plp";

type SearchViewProps = {
  query?: string | null;
};

export default function SearchView({ query }: SearchViewProps) {
  return (
    <div>
      {/* Bộ lọc trên mobile */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Đường dẫn (Breadcrumb) */}
        <div className="mt-4">
          <Breadcrumbs items={makeBreadcrumbs(query)} />
        </div>
        <div className="flex items-center justify-between border-b border-gray-200 pt-6 pb-6">
          {/* Dựa trên url */}
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            {query
              ? (
                  <>
                    Kết quả tìm kiếm cho
                    {' '}
                    <span className="text-blue-600 dark:text-blue-400">
                      "
                      {query}
                      "
                    </span>
                  </>
                )
              : (
                  'Tất cả sản phẩm'
                )}
          </h1>

          <SearchToolbar />
        </div>

        <section aria-labelledby="products-heading" className="pt-6 pb-24">
          <h2 id="products-heading" className="sr-only">
            Sản phẩm
          </h2>
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-4">
            {/* Bộ lọc */}
            <FacetsDesktop className="hidden lg:block" />

            {/* Lưới sản phẩm */}
            <ProductListingPage query={query} />
          </div>
        </section>
      </main>
    </div>
  );
}

function makeBreadcrumbs(query?: string | null) {
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: 'Search', href: '/search' },
  ];

  if (query) {
    crumbs.push({
      name: `"${query}"`,
      href: `/search?q=${encodeURIComponent(query)}`,
    });
  }

  return crumbs;
}
