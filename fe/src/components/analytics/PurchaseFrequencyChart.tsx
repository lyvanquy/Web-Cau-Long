import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { PurchaseFrequency } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface PurchaseFrequencyChartProps {
  data: PurchaseFrequency[];
  isLoading?: boolean;
  title?: string;
  type?: 'bar' | 'pie';
}

// Frequency colors mapping
const FREQUENCY_COLORS = {
  'Thường xuyên (10+)': '#722ed1',
  'Frequent (10+)': '#722ed1', // Backup for legacy data
  'Đều đặn (5-9)': '#1890ff',
  'Regular (5-9)': '#1890ff', // Backup for legacy data
  'Thỉnh thoảng (2-4)': '#52c41a',
  'Occasional (2-4)': '#52c41a', // Backup for legacy data
  'Chỉ một lần (1)': '#faad14',
  'One-time (1)': '#faad14' // Backup for legacy data
};

// Custom tooltip formatter
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const totalCustomers = payload[0].payload.totalCustomers || 
      payload.reduce((sum: number, p: any) => sum + p.payload.customerCount, 0);
    const percentage = totalCustomers > 0 ? ((data.customerCount / totalCustomers) * 100).toFixed(1) : '0';
    
    return (
      <div className="bg-white dark:bg-neutral-800 p-4 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700">
        <h4 className="font-semibold text-neutral-800 dark:text-neutral-200 mb-2">
          🛒 {data.frequency}
        </h4>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Số khách hàng:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {data.customerCount} người
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Tỷ lệ:</span>
            <span className="font-bold text-neutral-800 dark:text-neutral-200">
              {percentage}%
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const PurchaseFrequencyChart: React.FC<PurchaseFrequencyChartProps> = ({
  data,
  isLoading = false,
  title = "🛒 Tần suất mua hàng",
  type = 'bar'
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
        title="Chưa có dữ liệu tần suất"
        description="Hệ thống chưa có đủ dữ liệu để phân tích tần suất mua hàng của khách hàng."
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
  const totalCustomers = data.reduce((sum, freq) => sum + freq.customerCount, 0);
  const dataWithPercentage = data.map(freq => ({
    ...freq,
    percentage: totalCustomers > 0 ? ((freq.customerCount / totalCustomers) * 100).toFixed(1) : '0',
    totalCustomers
  }));

  // Sort data by frequency order
  const sortOrder = ['Frequent (10+)', 'Regular (5-9)', 'Occasional (2-4)', 'One-time (1)'];
  const sortedData = dataWithPercentage.sort((a, b) => 
    sortOrder.indexOf(a.frequency) - sortOrder.indexOf(b.frequency)
  );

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
    if (type === 'pie') {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={sortedData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={isMobile ? false : renderCustomizedLabel}
              outerRadius={isMobile ? 60 : 80}
              fill="#8884d8"
              dataKey="customerCount"
            >
              {sortedData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={FREQUENCY_COLORS[entry.frequency as keyof typeof FREQUENCY_COLORS] || '#6b7280'} 
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              formatter={(value, entry: any) => (
                <span className="text-neutral-700 dark:text-neutral-300">
                  {entry.payload.frequency}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      );
    }

    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={sortedData}
          margin={chartConfig.margin}
        >
          <CartesianGrid 
            strokeDasharray="3 3" 
            className="stroke-neutral-200 dark:stroke-neutral-700" 
          />
          <XAxis
            dataKey="frequency"
            className="text-neutral-600 dark:text-neutral-400"
            tick={{ fontSize: chartConfig.tickFontSize }}
            angle={chartConfig.textRotation}
            textAnchor="end"
            height={80}
          />
          <YAxis
            className="text-neutral-600 dark:text-neutral-400"
            tick={{ fontSize: chartConfig.tickFontSize }}
            width={chartConfig.axisWidth}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="customerCount"
            name="Số khách hàng"
            radius={[4, 4, 0, 0]}
          >
            {sortedData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={FREQUENCY_COLORS[entry.frequency as keyof typeof FREQUENCY_COLORS] || '#6b7280'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="purchase-frequency-chart"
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

      {/* Frequency breakdown */}
      <div className="mt-4 sm:mt-6 space-y-3">
        <h4 className="text-sm sm:text-base font-semibold text-neutral-800 dark:text-neutral-100 mb-3">
          📋 Chi tiết tần suất mua hàng
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {sortedData.map((freq) => (
            <div 
              key={freq.frequency}
              className="flex items-center justify-between p-2 sm:p-3 bg-neutral-50 dark:bg-neutral-700 rounded-lg"
            >
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div 
                  className="w-3 h-3 sm:w-4 sm:h-4 rounded-full"
                  style={{ 
                    backgroundColor: FREQUENCY_COLORS[freq.frequency as keyof typeof FREQUENCY_COLORS] || '#6b7280' 
                  }}
                />
                <span className="text-xs sm:text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  {freq.frequency}
                </span>
              </div>
              <div className="text-right">
                <div className="text-xs sm:text-sm font-bold text-neutral-800 dark:text-neutral-200">
                  {freq.customerCount} người
                </div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  {freq.percentage}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="mt-4 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-purple-600 dark:text-purple-400 font-medium">
            Khách trung thành
          </div>
          <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300">
            {(sortedData.find(f => f.frequency === 'Frequent (10+)')?.customerCount || 0) + 
             (sortedData.find(f => f.frequency === 'Regular (5-9)')?.customerCount || 0)}
          </div>
        </div>
        <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-orange-600 dark:text-orange-400 font-medium">
            Một lần
          </div>
          <div className="text-base sm:text-lg font-bold text-orange-700 dark:text-orange-300">
            {sortedData.find(f => f.frequency === 'One-time (1)')?.customerCount || 0}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">
            Tỷ lệ trung thành
          </div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {totalCustomers > 0 ? (
              ((sortedData.find(f => f.frequency === 'Frequent (10+)')?.customerCount || 0) + 
               (sortedData.find(f => f.frequency === 'Regular (5-9)')?.customerCount || 0)) / 
               totalCustomers * 100
            ).toFixed(1) : 0}%
          </div>
        </div>
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">
            Tiềm năng
          </div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {sortedData.find(f => f.frequency === 'Occasional (2-4)')?.customerCount || 0}
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-4 sm:mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/10 dark:to-blue-900/10 rounded-xl border border-purple-200 dark:border-purple-800">
        <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100 mb-2">
          💡 Nhận xét
        </h4>
        <div className="text-sm text-neutral-600 dark:text-neutral-400">
          {(() => {
            const oneTimePercent = parseFloat(sortedData.find(f => f.frequency === 'One-time (1)')?.percentage || '0');
            const loyalPercent = ((sortedData.find(f => f.frequency === 'Frequent (10+)')?.customerCount || 0) + 
                                (sortedData.find(f => f.frequency === 'Regular (5-9)')?.customerCount || 0)) / totalCustomers * 100;
            
            if (oneTimePercent > 60) {
              return "🔴 Tỷ lệ khách hàng mua một lần cao. Cần cải thiện chính sách giữ chân khách hàng.";
            } else if (loyalPercent > 30) {
              return "🟢 Tỷ lệ khách hàng trung thành tốt. Tiếp tục duy trì chất lượng dịch vụ.";
            } else {
              return "🟡 Cần cân bằng giữa thu hút khách mới và giữ chân khách cũ.";
            }
          })()}
        </div>
      </div>
    </div>
  );
};

export default PurchaseFrequencyChart;