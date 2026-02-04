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
  ComposedChart,
  Line,
} from 'recharts';
import { ChartDataPoint } from '@/services/analyticsApi';

interface ChartOptions {
  showRevenue: boolean;
  showOrders: boolean;
  showDelivered: boolean;
}

interface OrdersChartProps {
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
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">📦 Tổng đơn hàng:</span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {data.orderCount} đơn
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">✅ Đã giao:</span>
            <span className="font-bold text-green-600 dark:text-green-400">
              {data.deliveredOrders} đơn
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">🔄 Đang xử lý:</span>
            <span className="font-bold text-orange-600 dark:text-orange-400">
              {data.orderCount - data.deliveredOrders} đơn
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600 dark:text-neutral-400">📊 Tỷ lệ hoàn thành:</span>
            <span className="font-bold text-purple-600 dark:text-purple-400">
              {data.orderCount > 0 ? ((data.deliveredOrders / data.orderCount) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const OrdersChart: React.FC<OrdersChartProps> = ({ 
  data, 
  isLoading = false, 
  title = "📦 Thống kê đơn hàng 30 ngày qua",
  chartOptions = { showRevenue: true, showOrders: true, showDelivered: true }
}) => {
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
            <div className="text-6xl mb-4">📦</div>
            <p className="text-neutral-500 dark:text-neutral-400">
              Không có dữ liệu đơn hàng để hiển thị
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate completion rate for each day
  const chartData = data.map(item => ({
    ...item,
    pendingOrders: item.orderCount - item.deliveredOrders,
    completionRate: item.orderCount > 0 ? (item.deliveredOrders / item.orderCount) * 100 : 0
  }));

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="orders-chart"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Đã giao</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Đang xử lý</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span className="text-sm text-neutral-600 dark:text-neutral-400">Tỷ lệ hoàn thành</span>
          </div>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              className="stroke-neutral-200 dark:stroke-neutral-700" 
            />
            <XAxis
              dataKey="dateFormatted"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              yAxisId="orders"
              orientation="left"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: 12 }}
            />
            <YAxis
              yAxisId="percentage"
              orientation="right"
              className="text-neutral-600 dark:text-neutral-400"
              tick={{ fontSize: 12 }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Delivered orders bar */}
            {chartOptions.showDelivered && (
              <Bar
                yAxisId="orders"
                dataKey="deliveredOrders"
                stackId="orders"
                fill="#10b981"
                name="Đơn hàng đã giao"
                radius={[0, 0, 4, 4]}
              />
            )}
            
            {/* Pending orders bar */}
            {chartOptions.showOrders && (
              <Bar
                yAxisId="orders"
                dataKey="pendingOrders"
                stackId="orders"
                fill="#f59e0b"
                name="Đơn hàng đang xử lý"
                radius={[4, 4, 0, 0]}
              />
            )}
            
            {/* Completion rate line */}
            <Line
              yAxisId="percentage"
              type="monotone"
              dataKey="completionRate"
              stroke="#8b5cf6"
              strokeWidth={3}
              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: '#8b5cf6' }}
              name="Tỷ lệ hoàn thành (%)"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Summary stats */}
      <div className="mt-6 grid grid-cols-4 gap-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">Tổng đơn hàng</div>
          <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
            {data.reduce((sum, day) => sum + day.orderCount, 0)}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-sm text-green-600 dark:text-green-400 font-medium">Đã giao</div>
          <div className="text-lg font-bold text-green-700 dark:text-green-300">
            {data.reduce((sum, day) => sum + day.deliveredOrders, 0)}
          </div>
        </div>
        <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
          <div className="text-sm text-orange-600 dark:text-orange-400 font-medium">Đang xử lý</div>
          <div className="text-lg font-bold text-orange-700 dark:text-orange-300">
            {data.reduce((sum, day) => sum + (day.orderCount - day.deliveredOrders), 0)}
          </div>
        </div>
        <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
          <div className="text-sm text-purple-600 dark:text-purple-400 font-medium">Tỷ lệ hoàn thành</div>
          <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
            {data.length > 0 ? (
              (data.reduce((sum, day) => sum + day.deliveredOrders, 0) / 
               data.reduce((sum, day) => sum + day.orderCount, 0) * 100).toFixed(1)
            ) : 0}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrdersChart;