import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { ChartDataPoint } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface ChartOptions {
  showRevenue: boolean;
  showOrders: boolean;
  showDelivered: boolean;
}

interface RevenueChartProps {
  data: ChartDataPoint[];
  isLoading?: boolean;
  title?: string;
  chartOptions?: ChartOptions;
}

// Custom tooltip formatter
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700">
        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          📅 {data.date}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">💰 Doanh thu:</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND'
              }).format(data.revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">📦 Đơn hàng:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {data.orderCount} đơn
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">✅ Đã giao:</span>
            <span className="font-bold text-purple-600 dark:text-purple-400">
              {data.deliveredOrders} đơn
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Format currency for Y-axis
const formatCurrency = (value: number) => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }
  return value.toString();
};

const RevenueChart: React.FC<RevenueChartProps> = ({ 
  data, 
  isLoading = false, 
  title = "📈 Doanh thu 30 ngày qua",
  chartOptions = { showRevenue: true, showOrders: true, showDelivered: true }
}) => {
  const { getChartResponsiveConfig } = useResponsive();
  const chartConfig = getChartResponsiveConfig();
  if (isLoading) {
    return <LoadingSkeleton type="chart" />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        type="no-data"
        title="Chưa có dữ liệu doanh thu"
        description="Hệ thống chưa có dữ liệu doanh thu để hiển thị biểu đồ. Dữ liệu sẽ xuất hiện khi có đơn hàng."
        illustration="chart"
        action={{
          label: 'Refresh dữ liệu',
          onClick: () => window.location.reload(),
          icon: '🔄'
        }}
      />
    );
  }

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="revenue-chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-3 sm:space-x-4">
          {chartOptions.showRevenue && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">Doanh thu</span>
            </div>
          )}
          {chartOptions.showOrders && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">Đơn hàng</span>
            </div>
          )}
          {chartOptions.showDelivered && (
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">Đã giao</span>
            </div>
          )}
        </div>
      </div>

      <div style={{ height: chartConfig.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={chartConfig.margin}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-neutral-200 dark:stroke-neutral-700" 
            />
            <XAxis
              dataKey="dateFormatted"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              interval="preserveStartEnd"
              angle={chartConfig.textRotation}
              textAnchor={chartConfig.textRotation < 0 ? 'end' : 'middle'}
              height={chartConfig.textRotation < 0 ? 60 : 30}
            />
            <YAxis
              yAxisId="revenue"
              orientation="left"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              tickFormatter={formatCurrency}
              width={chartConfig.axisWidth}
            />
            <YAxis
              yAxisId="orders"
              orientation="right"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              width={chartConfig.axisWidth - 10}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Revenue line */}
            {chartOptions.showRevenue && (
              <Line
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#10b981' }}
                name="Doanh thu (VND)"
              />
            )}
            
            {/* Orders line */}
            {chartOptions.showOrders && (
              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="orderCount"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: '#3b82f6' }}
                name="Số đơn hàng"
              />
            )}
            
            {/* Delivered orders line */}
            {chartOptions.showDelivered && (
              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="deliveredOrders"
                stroke="#8b5cf6"
                strokeWidth={2}
                strokeDasharray="2 2"
                dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, fill: '#8b5cf6' }}
                name="Đơn hàng đã giao"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary stats */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">Tổng doanh thu</div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {new Intl.NumberFormat('vi-VN', {
              style: 'currency',
              currency: 'VND',
              notation: 'compact'
            }).format(data.reduce((sum, day) => sum + day.revenue, 0))}
          </div>
        </div>
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">Tổng đơn hàng</div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {data.reduce((sum, day) => sum + day.orderCount, 0)} đơn
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">Trung bình/ngày</div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {(data.reduce((sum, day) => sum + day.revenue, 0) / data.length / 1000000).toFixed(1)}M
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueChart;