import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { MonthlyGrowth, CustomerGrowth } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface CustomerGrowthChartProps {
  monthlyData: MonthlyGrowth[];
  growthStats: CustomerGrowth;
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
          📅 {new Date(data.month).toLocaleDateString('vi-VN', { 
            year: 'numeric', 
            month: 'long' 
          })}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Khách hàng mới:</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              +{data.newCustomers} người
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomerGrowthChart: React.FC<CustomerGrowthChartProps> = ({
  monthlyData,
  growthStats,
  isLoading = false,
  title = "📈 Tăng trưởng khách hàng"
}) => {
  const { getChartResponsiveConfig } = useResponsive();
  const chartConfig = getChartResponsiveConfig();

  if (isLoading) {
    return <LoadingSkeleton type="chart" />;
  }

  if (!monthlyData || monthlyData.length === 0) {
    return (
      <EmptyState
        type="no-data"
        title="Chưa có dữ liệu tăng trưởng"
        description="Hệ thống chưa có đủ dữ liệu để hiển thị tăng trưởng khách hàng."
        illustration="chart"
        action={{
          label: 'Refresh dữ liệu',
          onClick: () => window.location.reload(),
          icon: '🔄'
        }}
      />
    );
  }

  // Format data for chart
  const chartData = monthlyData.map(item => ({
    ...item,
    monthFormatted: new Date(item.month).toLocaleDateString('vi-VN', { 
      month: 'short',
      year: '2-digit'
    })
  }));

  // Calculate growth rate
  const getGrowthRate = () => {
    if (chartData.length < 2) return 0;
    const current = chartData[chartData.length - 1].newCustomers;
    const previous = chartData[chartData.length - 2].newCustomers;
    if (previous === 0) return 0;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const growthRate = parseFloat(getGrowthRate());

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="customer-growth-chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-2">
          <div className={`
            text-xs sm:text-sm font-medium px-2 py-1 rounded-full
            ${growthRate >= 0 
              ? 'text-green-700 bg-green-100 dark:text-green-300 dark:bg-green-900/30' 
              : 'text-red-700 bg-red-100 dark:text-red-300 dark:bg-red-900/30'
            }
          `}>
            {growthRate >= 0 ? '↗️' : '↘️'} {Math.abs(growthRate)}%
          </div>
        </div>
      </div>

      <div style={{ height: chartConfig.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={chartConfig.margin}
          >
            <defs>
              <linearGradient id="customerGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-neutral-200 dark:stroke-neutral-700" 
            />
            <XAxis
              dataKey="monthFormatted"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              angle={chartConfig.textRotation}
              textAnchor={chartConfig.textRotation < 0 ? 'end' : 'middle'}
              height={chartConfig.textRotation < 0 ? 60 : 30}
            />
            <YAxis
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
              width={chartConfig.axisWidth}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            <Area
              type="monotone"
              dataKey="newCustomers"
              stroke="#10b981"
              strokeWidth={3}
              fill="url(#customerGradient)"
              name="Khách hàng mới"
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#10b981' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Growth Stats Cards */}
      <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">
            Khách hàng mới (30 ngày)
          </div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            +{growthStats.newCustomers}
          </div>
        </div>
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">
            Khách hàng quay lại
          </div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {growthStats.returningCustomers}
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">
            Tổng hoạt động
          </div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {growthStats.totalActive}
          </div>
        </div>
      </div>

      {/* Growth Insights */}
      <div className="mt-4 sm:mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/10 dark:to-green-900/10 rounded-xl border border-blue-200 dark:border-blue-800">
        <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 mb-2">
          📊 Thông tin chi tiết
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Tăng trưởng tháng này:</span>
            <span className={`font-bold ${
              growthRate >= 0 
                ? 'text-green-600 dark:text-green-400' 
                : 'text-red-600 dark:text-red-400'
            }`}>
              {growthRate >= 0 ? '+' : ''}{growthRate}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Trung bình/tháng:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {Math.round(chartData.reduce((sum, month) => sum + month.newCustomers, 0) / chartData.length)} người
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Tỷ lệ quay lại:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {growthStats.totalActive > 0 
                ? ((growthStats.returningCustomers / growthStats.totalActive) * 100).toFixed(1)
                : 0
              }%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-neutral-600 dark:text-neutral-400">Tháng tốt nhất:</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              +{Math.max(...chartData.map(m => m.newCustomers))} người
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerGrowthChart;