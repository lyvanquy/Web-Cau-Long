import React from 'react';
import { ChartSummary } from '@/services/analyticsApi';

interface StatsCardsProps {
  summary?: ChartSummary;
  isLoading?: boolean;
  period?: {
    startDate: string;
    endDate: string;
    days: number;
  };
}

const StatsCards: React.FC<StatsCardsProps> = ({ summary, isLoading, period }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-700 animate-pulse">
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded mb-3"></div>
            <div className="h-8 bg-neutral-200 dark:bg-neutral-700 rounded mb-2"></div>
            <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!summary) {
    return null;
  }

  const stats = [
    {
      id: 'orders',
      title: 'Tổng đơn hàng',
      value: summary.totalOrders.toLocaleString('vi-VN'),
      icon: '📦',
      bgColor: 'from-blue-500 to-blue-600',
      bgLight: 'bg-blue-50 dark:bg-blue-900/20',
      textColor: 'text-blue-600 dark:text-blue-400',
      textDark: 'text-blue-700 dark:text-blue-300',
      subtitle: `${summary.avgDailyOrders} đơn/ngày`
    },
    {
      id: 'revenue',
      title: 'Tổng doanh thu',
      value: new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(summary.totalRevenue),
      icon: '💰',
      bgColor: 'from-green-500 to-green-600',
      bgLight: 'bg-green-50 dark:bg-green-900/20',
      textColor: 'text-green-600 dark:text-green-400',
      textDark: 'text-green-700 dark:text-green-300',
      subtitle: `${new Intl.NumberFormat('vi-VN', {
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(Number(summary.avgDailyRevenue))} VND/ngày`
    },
    {
      id: 'delivered',
      title: 'Đã giao thành công',
      value: summary.totalDeliveredOrders.toLocaleString('vi-VN'),
      icon: '✅',
      bgColor: 'from-purple-500 to-purple-600',
      bgLight: 'bg-purple-50 dark:bg-purple-900/20',
      textColor: 'text-purple-600 dark:text-purple-400',
      textDark: 'text-purple-700 dark:text-purple-300',
      subtitle: `${((summary.totalDeliveredOrders / summary.totalOrders) * 100).toFixed(1)}% tỷ lệ thành công`
    },
    {
      id: 'period',
      title: 'Khoảng thời gian',
      value: period ? `${period.days} ngày` : '-',
      icon: '📅',
      bgColor: 'from-orange-500 to-orange-600',
      bgLight: 'bg-orange-50 dark:bg-orange-900/20',
      textColor: 'text-orange-600 dark:text-orange-400',
      textDark: 'text-orange-700 dark:text-orange-300',
      subtitle: period ? `${period.startDate} - ${period.endDate}` : 'Chọn khoảng thời gian'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.id}
          className={`${stat.bgLight} rounded-2xl p-6 border border-neutral-200 dark:border-neutral-700 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group cursor-pointer`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 bg-gradient-to-br ${stat.bgColor} rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
              <span className="text-2xl text-white">{stat.icon}</span>
            </div>
            <div className="text-right">
              <div className={`text-sm font-medium ${stat.textColor}`}>
                {stat.title}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className={`text-2xl font-bold ${stat.textDark}`}>
              {stat.value}
            </div>
            <div className={`text-sm ${stat.textColor}`}>
              {stat.subtitle}
            </div>
          </div>

          {/* Hover effect indicator */}
          <div className={`mt-3 h-1 bg-gradient-to-r ${stat.bgColor} rounded-full transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`}></div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;