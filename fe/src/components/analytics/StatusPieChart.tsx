import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { StatusChartData } from '@/services/analyticsApi';
import useResponsive from '@/hooks/useResponsive';

interface StatusPieChartProps {
  data: StatusChartData[];
  isLoading?: boolean;
  title?: string;
}

// Status colors mapping
const STATUS_COLORS = {
  pending: '#f59e0b',      // yellow
  processing: '#3b82f6',   // blue
  shipped: '#8b5cf6',      // purple
  delivered: '#10b981',    // green
  cancelled: '#ef4444',    // red
};

// Status labels mapping
const STATUS_LABELS = {
  pending: 'Chờ xử lý',
  processing: 'Đang xử lý',
  shipped: 'Đã gửi hàng',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

// Custom tooltip formatter
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700">
        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          📦 {STATUS_LABELS[data.status as keyof typeof STATUS_LABELS] || data.status}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Số đơn:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {data.count} đơn
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Tỷ lệ:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {data.percentage}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Giá trị:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                notation: 'compact'
              }).format(data.value)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Custom label formatter
const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent, index, data
}: any) => {
  if (percent < 0.05) return null; // Hide labels for slices < 5%
  
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="white" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      fontSize={12}
      fontWeight="bold"
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const StatusPieChart: React.FC<StatusPieChartProps> = ({ 
  data, 
  isLoading = false, 
  title = "🥧 Phân bố trạng thái đơn hàng" 
}) => {
  const { isMobile, getChartResponsiveConfig } = useResponsive();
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
            <div className="text-6xl mb-4">🥧</div>
            <p className="text-neutral-500 dark:text-neutral-400">
              Không có dữ liệu trạng thái để hiển thị
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="status-chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          {data.reduce((sum, item) => sum + item.count, 0)} đơn hàng
        </div>
      </div>

      <div style={{ height: chartConfig.height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={isMobile ? false : renderCustomizedLabel}
              outerRadius={isMobile ? 60 : 80}
              fill="#8884d8"
              dataKey="count"
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={STATUS_COLORS[entry.status as keyof typeof STATUS_COLORS] || '#6b7280'} 
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              formatter={(value, entry: any) => (
                <span className="text-neutral-700 dark:text-neutral-300">
                  {STATUS_LABELS[entry.payload.status as keyof typeof STATUS_LABELS] || entry.payload.status}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Status breakdown */}
      <div className="mt-4 sm:mt-6 space-y-3">
        <h4 className="text-sm sm:text-base font-semibold text-neutral-800 dark:text-neutral-100 mb-3">
          📊 Chi tiết trạng thái
        </h4>
        <div className="grid grid-cols-1 gap-2 sm:gap-3">
          {data.map((item) => (
            <div 
              key={item.status}
              className="flex items-center justify-between p-2 sm:p-3 bg-neutral-50 dark:bg-neutral-700 rounded-lg"
            >
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div 
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                  style={{ 
                    backgroundColor: STATUS_COLORS[item.status as keyof typeof STATUS_COLORS] || '#6b7280' 
                  }}
                />
                <span className="text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  {STATUS_LABELS[item.status as keyof typeof STATUS_LABELS] || item.status}
                </span>
              </div>
              <div className="text-right">
                <div className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  {item.count} đơn
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {item.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">Tổng đơn hàng</div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {data.reduce((sum, item) => sum + item.count, 0)}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">Tổng giá trị</div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {new Intl.NumberFormat('vi-VN', {
              notation: 'compact'
            }).format(data.reduce((sum, item) => sum + item.value, 0))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusPieChart;