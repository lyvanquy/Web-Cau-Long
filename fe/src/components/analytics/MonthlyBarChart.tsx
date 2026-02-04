import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { MonthlyChartData } from '@/services/analyticsApi';
import useResponsive from '@/hooks/useResponsive';

interface MonthlyBarChartProps {
  data: MonthlyChartData[];
  isLoading?: boolean;
  title?: string;
}

// Custom tooltip formatter
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700">
        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          📅 {data.month}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">💰 Doanh thu:</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                notation: 'compact'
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
            <span className="text-sm text-neutral-600 dark:text-neutral-400">📊 TB/đơn:</span>
            <span className="font-bold text-purple-600 dark:text-purple-400">
              {data.orderCount > 0 ? 
                new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND',
                  notation: 'compact'
                }).format(data.revenue / data.orderCount) 
                : '0'
              }
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const MonthlyBarChart: React.FC<MonthlyBarChartProps> = ({ 
  data, 
  isLoading = false, 
  title = "📊 Thống kê theo tháng" 
}) => {
  const { getChartResponsiveConfig } = useResponsive();
  const chartConfig = getChartResponsiveConfig();
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-6 border border-neutral-200 dark:border-neutral-700">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-6">
          {title}
        </h3>
        <div className="h-80 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-6 border border-neutral-200 dark:border-neutral-700">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-6">
          {title}
        </h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">📊</div>
            <p className="text-neutral-500 dark:text-neutral-400">
              Không có dữ liệu theo tháng để hiển thị
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="monthly-chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-3 sm:space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">Đơn hàng</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">Doanh thu</span>
          </div>
        </div>
      </div>

      <div style={{ height: chartConfig.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={chartConfig.margin}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-neutral-200 dark:stroke-neutral-700" 
            />
            <XAxis
              dataKey="month"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              angle={chartConfig.textRotation}
              textAnchor="end"
              height={Math.abs(chartConfig.textRotation) > 30 ? 80 : 60}
            />
            <YAxis
              yAxisId="orders"
              orientation="left"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              width={chartConfig.axisWidth - 10}
            />
            <YAxis
              yAxisId="revenue"
              orientation="right"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              width={chartConfig.axisWidth}
              tickFormatter={(value) => 
                new Intl.NumberFormat('vi-VN', { 
                  notation: 'compact' 
                }).format(value)
              }
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Orders bars */}
            <Bar
              yAxisId="orders"
              dataKey="orderCount"
              fill="#3b82f6"
              name="Số đơn hàng"
              radius={[4, 4, 0, 0]}
            />
            
            {/* Revenue bars */}
            <Bar
              yAxisId="revenue"
              dataKey="revenue"
              fill="#10b981"
              name="Doanh thu (VND)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary stats */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">Tổng tháng</div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {data.length}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">TB doanh thu/tháng</div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {new Intl.NumberFormat('vi-VN', {
              notation: 'compact'
            }).format(data.reduce((sum, month) => sum + month.revenue, 0) / data.length)}
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">TB đơn/tháng</div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {Math.round(data.reduce((sum, month) => sum + month.orderCount, 0) / data.length)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyBarChart;