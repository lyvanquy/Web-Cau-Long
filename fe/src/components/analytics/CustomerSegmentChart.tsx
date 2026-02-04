import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { CustomerSegment } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface CustomerSegmentChartProps {
  data: CustomerSegment[];
  isLoading?: boolean;
  title?: string;
  type?: 'pie' | 'bar';
}

// Segment colors mapping
const SEGMENT_COLORS = {
  VIP: '#722ed1',
  Premium: '#1890ff', 
  Regular: '#52c41a',
  New: '#faad14'
};

// Segment descriptions
const SEGMENT_INFO = {
  VIP: { min: '50M+', description: 'Khách hàng VIP (>50M)' },
  Premium: { min: '10M-50M', description: 'Khách hàng Premium (10M-50M)' },
  Regular: { min: '1M-10M', description: 'Khách hàng thường (1M-10M)' },
  New: { min: '<1M', description: 'Khách hàng mới (<1M)' }
};

// Custom tooltip formatter
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700">
        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          🎯 {SEGMENT_INFO[data.segment as keyof typeof SEGMENT_INFO]?.description || data.segment}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Số khách hàng:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {data.customerCount} người
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">LTV trung bình:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {new Intl.NumberFormat('vi-VN', {
                style: 'currency',
                currency: 'VND',
                notation: 'compact'
              }).format(data.avgLTV)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Khoảng:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {SEGMENT_INFO[data.segment as keyof typeof SEGMENT_INFO]?.min || 'N/A'}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const CustomerSegmentChart: React.FC<CustomerSegmentChartProps> = ({
  data,
  isLoading = false,
  title = "📊 Phân khúc khách hàng",
  type = 'pie'
}) => {
  const { isMobile, getChartResponsiveConfig } = useResponsive();
  const chartConfig = getChartResponsiveConfig();

  if (isLoading) {
    return <LoadingSkeleton type="chart" />;
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        type="no-data"
        title="Chưa có dữ liệu phân khúc"
        description="Hệ thống chưa có đủ dữ liệu để phân tích phân khúc khách hàng."
        illustration="chart"
        action={{
          label: 'Refresh dữ liệu',
          onClick: () => window.location.reload(),
          icon: '🔄'
        }}
      />
    );
  }

  // Calculate total customers and percentages
  const totalCustomers = data.reduce((sum, segment) => sum + segment.customerCount, 0);
  const dataWithPercentage = data.map(segment => ({
    ...segment,
    percentage: totalCustomers > 0 ? ((segment.customerCount / totalCustomers) * 100).toFixed(1) : '0'
  }));

  // Custom label formatter for pie chart
  const renderCustomizedLabel = ({
    cx, cy, midAngle, innerRadius, outerRadius, percent, index, payload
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
        fontSize={isMobile ? 10 : 12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const renderChart = () => {
    if (type === 'bar') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={dataWithPercentage}
            margin={chartConfig.margin}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-neutral-200 dark:stroke-neutral-700" 
            />
            <XAxis
              dataKey="segment"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
            />
            <YAxis
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: chartConfig.tickFontSize }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              dataKey="customerCount"
              name="Số khách hàng"
              radius={[4, 4, 0, 0]}
            >
              {dataWithPercentage.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={SEGMENT_COLORS[entry.segment] || '#6b7280'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={dataWithPercentage}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={isMobile ? false : renderCustomizedLabel}
            outerRadius={isMobile ? 60 : 80}
            fill="#8884d8"
            dataKey="customerCount"
          >
            {dataWithPercentage.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={SEGMENT_COLORS[entry.segment] || '#6b7280'} 
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            formatter={(value, entry: any) => (
              <span className="text-neutral-700 dark:text-neutral-300">
                {SEGMENT_INFO[entry.payload.segment as keyof typeof SEGMENT_INFO]?.description || entry.payload.segment}
              </span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="customer-segment-chart"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-2">
          <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            {totalCustomers} khách hàng
          </div>
        </div>
      </div>

      <div style={{ height: chartConfig.height }}>
        {renderChart()}
      </div>

      {/* Segment breakdown */}
      <div className="mt-4 sm:mt-6 space-y-3">
        <h4 className="text-sm sm:text-base font-semibold text-neutral-800 dark:text-neutral-100 mb-3">
          📈 Chi tiết phân khúc
        </h4>
        <div className="grid grid-cols-1 gap-2 sm:gap-3">
          {dataWithPercentage.map((segment) => (
            <div 
              key={segment.segment}
              className="flex items-center justify-between p-2 sm:p-3 bg-neutral-50 dark:bg-neutral-700 rounded-lg"
            >
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div 
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                  style={{ 
                    backgroundColor: SEGMENT_COLORS[segment.segment] || '#6b7280' 
                  }}
                />
                <div>
                  <span className="text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    {segment.segment}
                  </span>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {SEGMENT_INFO[segment.segment]?.min}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  {segment.customerCount} người
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {segment.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="mt-4 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">
            Tổng khách hàng
          </div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {totalCustomers}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">
            Phân khúc
          </div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {data.length}
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">
            LTV trung bình
          </div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {new Intl.NumberFormat('vi-VN', {
              notation: 'compact'
            }).format(data.reduce((sum, seg) => sum + seg.avgLTV, 0) / data.length)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSegmentChart;