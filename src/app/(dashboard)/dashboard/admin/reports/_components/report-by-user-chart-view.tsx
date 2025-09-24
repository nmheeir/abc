'use client';

import { useMemo } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useReportByUser } from '@/api/reports/admin/use-report-by-user';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from "@/libs/utils";

type ChartItem = {
  name: string;
  revenue: number;
  orders: number;
  avgOrderValue: number;
};

type Props = {
  data: ChartItem[];
  isLoading: boolean;
  error?: Error | null;
};

export function ReportSalesByCustomerChart() {
  const { data, isLoading, error } = useReportByUser({
    variables: {}, // không filter theo customerId
  });

  const chartData = useMemo(() => {
    if (!data?.data.data) {
      return [];
    }
    return data.data.data.map(item => ({
      name: item.customerName,
      revenue: item.totalRevenue,
      orders: item.totalOrders,
      avgOrderValue: item.avgOrderValue,
    }));
  }, [data]);

  return (
    <div className="flex flex-col gap-4">
      <ReportSalesByCustomerChartView
        data={chartData}
        isLoading={isLoading}
        error={error}
      />
    </div>
  );
}

function ReportSalesByCustomerChartView({ data, isLoading, error }: Props) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Báo cáo doanh số theo khách hàng</CardTitle>
      </CardHeader>
      <CardContent className="h-[400px]">
        {isLoading && <Skeleton className="h-full w-full" />}
        {error && (
          <Alert>
            <AlertDescription>Lỗi khi tải báo cáo theo khách hàng</AlertDescription>
          </Alert>
        )}
        {!isLoading && !error && data.length === 0 && (
          <Alert>
            <AlertDescription>Không có dữ liệu</AlertDescription>
          </Alert>
        )}
        {!isLoading && !error && data.length > 0 && (
          <ResponsiveContainer>
            <ComposedChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickFormatter={(value) => formatCurrency(value)}
              />
              <YAxis dataKey="name" type="category" width={200} />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                content={({ active, payload, label }) => {
                  if (!active || !payload) return null;

                  return (
                    <div className="rounded-lg border bg-white px-4 py-3 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100">
                      <p className="mb-2 font-semibold text-gray-800 dark:text-gray-100">
                        {label}
                      </p>
                      <div className="space-y-2">
                        {payload.map((entry, index) => (
                          <div
                            key={`item-${index}`}
                            className="flex justify-between gap-4 text-sm"
                          >
                            <span className="text-gray-600 dark:text-gray-300">
                              {entry.name}:
                            </span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {entry.name === 'Doanh thu' ||
                              entry.name === 'Giá trị TB/đơn'
                                ? formatCurrency(entry.value as number)
                                : (entry.value as number).toLocaleString('vi-VN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }}
              />
              <Legend />
              <Bar
                dataKey="revenue"
                fill="#82ca9d"
                name="Doanh thu"
                barSize={20}
              />
              <Bar
                dataKey="orders"
                fill="#8884d8"
                name="Số đơn hàng"
                barSize={20}
              />
              <Line
                type="monotone"
                dataKey="avgOrderValue"
                stroke="#ffc658"
                name="Giá trị TB/đơn"
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
