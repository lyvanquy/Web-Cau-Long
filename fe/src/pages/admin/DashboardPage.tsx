import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetDashboardStatsQuery, useGetDashboardRecentOrdersQuery } from '@/services/adminDashboardApi';
import { formatPrice } from '@/utils/format';
import { usePermissions } from '@/hooks/usePermissions';
import PermissionWrapper from '@/components/common/PermissionWrapper';

// Status badge colors
const statusColors: Record<string, string> = {
  pending:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  processing:
    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  shipped:
    'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300',
  delivered:
    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const DashboardPage: React.FC = () => {
  console.log('🚨🚨🚨 DashboardPage: COMPONENT IS MOUNTING!!! - TIMESTAMP:', new Date().toISOString());
  const { t, i18n } = useTranslation();
  const { hasPermission } = usePermissions();

  // Debug logging
  console.log('DashboardPage - i18n ready:', i18n.isInitialized);
  console.log('DashboardPage - current language:', i18n.language);
  console.log('DashboardPage - test translation:', t('admin.dashboard.title'));
  console.log('🔥 DashboardPage: AFTER i18n logs');

  console.log('🔍 DashboardPage: Starting component render');

  // Fetch dashboard stats
  const {
    data: dashboardData,
    isLoading: isDashboardLoading,
    isError: isDashboardError,
  } = useGetDashboardStatsQuery();

  console.log('🔍 DashboardPage - stats data:', dashboardData);
  console.log('🔍 DashboardPage - loading:', isDashboardLoading);
  console.log('🔍 DashboardPage - error:', isDashboardError);

  // Fetch recent orders - Sử dụng endpoint dashboard riêng (chỉ cần quyền dashboard)
  console.log('🔍 DashboardPage: About to call useGetDashboardRecentOrdersQuery');
  const { data: ordersData, isLoading: isOrdersLoading, error: ordersError } =
    useGetDashboardRecentOrdersQuery({ limit: 5 });

  console.log('🔍 DashboardPage: ordersData =', ordersData);
  console.log('🔍 DashboardPage: ordersData.data =', ordersData?.data);
  console.log('🔍 DashboardPage: ordersData.data.orders =', ordersData?.data?.orders);
  console.log('🔍 DashboardPage: isOrdersLoading =', isOrdersLoading);
  console.log('🔍 DashboardPage: ordersError =', ordersError);
  
  // Check current user role
  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;
  console.log('🔍 DashboardPage: currentUser =', currentUser);

  // Format currency
  const formatCurrency = (amount: number) => {
    const locale = i18n.language === 'vi' ? 'vi-VN' : 'en-US';
    const currency = i18n.language === 'vi' ? 'VND' : 'USD';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    const locale = i18n.language === 'vi' ? 'vi-VN' : 'en-US';
    return new Date(dateString).toLocaleDateString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  // Format growth percentage
  const formatGrowth = (growth: number) => {
    const isPositive = growth >= 0;
    return {
      value: Math.abs(growth).toFixed(1),
      isPositive,
      color: isPositive
        ? 'text-green-600 dark:text-green-400'
        : 'text-red-600 dark:text-red-400',
      icon: isPositive ? 'up' : 'down',
    };
  };

  if (isDashboardLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mb-8">
          {t('admin.dashboard.title')}
        </h1>

        {/* Loading Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6 animate-pulse"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-24"></div>
                <div className="w-10 h-10 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
              </div>
              <div className="h-8 bg-neutral-200 dark:bg-neutral-700 rounded w-20 mb-2"></div>
              <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-32"></div>
            </div>
          ))}
        </div>

        {/* Loading Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {[...Array(2)].map((_, index) => (
            <div
              key={index}
              className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-6 animate-pulse"
            >
              <div className="h-6 bg-neutral-200 dark:bg-neutral-700 rounded w-32 mb-4"></div>
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded"
                  ></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isDashboardError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-neutral-800 dark:text-neutral-100 mb-8">
          {t('admin.dashboard.title')}
        </h1>
        <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-sm p-8 text-center">
          <div className="text-error-500 mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-16 w-16 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
            {t('admin.dashboard.errors.loadingDashboard')}
          </h2>
          <p className="text-neutral-500 dark:text-neutral-400">
            {t('admin.dashboard.errors.failedToLoad')}
          </p>
        </div>
      </div>
    );
  }

  const stats = dashboardData?.data;
  const recentOrders = ordersData?.data?.orders || [];
  
  console.log('🔍 DashboardPage: recentOrders =', recentOrders);
  console.log('🔍 DashboardPage: recentOrders.length =', recentOrders.length);

  return (
    <div className="container mx-auto px-4 py-8 animate-fadeIn">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-neutral-800 dark:text-neutral-100 bg-gradient-to-r from-primary-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
            {t('admin.dashboard.title')}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 text-lg">
            Tổng quan thông tin kinh doanh
          </p>
        </div>
        <div className="text-sm text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-4 py-2 rounded-full shadow-sm border border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>
              {t('admin.dashboard.lastUpdated')}:{' '}
              {new Date().toLocaleString(
                i18n.language === 'vi' ? 'vi-VN' : 'en-US'
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Revenue */}
        <div className="group bg-gradient-to-br from-white via-white to-primary-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-primary-900/20 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transform hover:-translate-y-2 transition-all duration-300 hover:border-primary-300 dark:hover:border-primary-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
              {t('admin.dashboard.stats.totalRevenue')}
            </h2>
            <div className="p-3 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-neutral-800 dark:text-neutral-100 mb-2">
            {formatCurrency(stats?.overview.totalRevenue || 0)}
          </div>
          {stats?.growth.revenue !== undefined && (
            <div
              className={`mt-2 text-sm flex items-center ${formatGrowth(stats.growth.revenue).color}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    formatGrowth(stats.growth.revenue).isPositive
                      ? 'M5 10l7-7m0 0l7 7m-7-7v18'
                      : 'M19 14l-7 7m0 0l-7-7m7 7V3'
                  }
                />
              </svg>
              <span>
                {formatGrowth(stats.growth.revenue).value}%{' '}
                {t('admin.dashboard.stats.fromLastMonth')}
              </span>
            </div>
          )}
        </div>

        {/* Total Orders */}
        <div className="group bg-gradient-to-br from-white via-white to-blue-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-blue-900/20 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transform hover:-translate-y-2 transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
              {t('admin.dashboard.stats.totalOrders')}
            </h2>
            <div className="p-3 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-neutral-800 dark:text-neutral-100 mb-2">
            {stats?.overview.totalOrders || 0}
          </div>
          {stats?.growth.orders !== undefined && (
            <div
              className={`mt-2 text-sm flex items-center ${formatGrowth(stats.growth.orders).color}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    formatGrowth(stats.growth.orders).isPositive
                      ? 'M5 10l7-7m0 0l7 7m-7-7v18'
                      : 'M19 14l-7 7m0 0l-7-7m7 7V3'
                  }
                />
              </svg>
              <span>
                {formatGrowth(stats.growth.orders).value}%{' '}
                {t('admin.dashboard.stats.fromLastMonth')}
              </span>
            </div>
          )}
        </div>

        {/* Total Users */}
        <div className="group bg-gradient-to-br from-white via-white to-green-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-green-900/20 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transform hover:-translate-y-2 transition-all duration-300 hover:border-green-300 dark:hover:border-green-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
              {t('admin.dashboard.stats.totalUsers')}
            </h2>
            <div className="p-3 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-neutral-800 dark:text-neutral-100 mb-2">
            {stats?.overview.totalUsers || 0}
          </div>
          {stats?.growth.users !== undefined && (
            <div
              className={`mt-2 text-sm flex items-center ${formatGrowth(stats.growth.users).color}`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d={
                    formatGrowth(stats.growth.users).isPositive
                      ? 'M5 10l7-7m0 0l7 7m-7-7v18'
                      : 'M19 14l-7 7m0 0l-7-7m7 7V3'
                  }
                />
              </svg>
              <span>
                {formatGrowth(stats.growth.users).value}%{' '}
                {t('admin.dashboard.stats.fromLastMonth')}
              </span>
            </div>
          )}
        </div>

        {/* Total Products */}
        <div className="group bg-gradient-to-br from-white via-white to-amber-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-amber-900/20 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transform hover:-translate-y-2 transition-all duration-300 hover:border-amber-300 dark:hover:border-amber-600">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
              {t('admin.dashboard.stats.totalProducts')}
            </h2>
            <div className="p-3 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                />
              </svg>
            </div>
          </div>
          <div className="text-3xl font-black text-neutral-800 dark:text-neutral-100 mb-2">
            {stats?.overview.totalProducts || 0}
          </div>
          <div className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {t('admin.dashboard.stats.activeProducts')}
          </div>
        </div>
      </div>

      {/* Pending Orders Alert */}
      {stats?.overview.pendingOrders > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-8">
          <div className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <span className="text-yellow-800 dark:text-yellow-200 font-medium">
              {t('admin.dashboard.alerts.pendingOrders', {
                count: stats.overview.pendingOrders,
              })}
            </span>
            <PermissionWrapper resource="orders" action="read">
              <Link
                to="/admin/orders?status=pending"
                className="ml-auto text-yellow-600 dark:text-yellow-400 hover:text-yellow-700 dark:hover:text-yellow-300 font-medium text-sm"
              >
                {t('admin.dashboard.alerts.viewOrders')} →
              </Link>
            </PermissionWrapper>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="group bg-gradient-to-br from-white via-white to-blue-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-blue-900/20 rounded-2xl shadow-lg hover:shadow-2xl border border-neutral-200 dark:border-neutral-700 hover:border-blue-300 dark:hover:border-blue-600 overflow-hidden transform hover:-translate-y-1 transition-all duration-300">
          <div className="px-6 py-5 border-b border-neutral-200 dark:border-neutral-700 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {t('admin.dashboard.sections.recentOrders')}
                </h2>
              </div>
              <PermissionWrapper resource="orders" action="read">
                <Link
                  to="/admin/orders"
                  className="px-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:text-white hover:bg-blue-600 dark:hover:bg-blue-500 font-medium rounded-lg border border-blue-200 dark:border-blue-600 hover:border-blue-600 transition-all duration-200 hover:shadow-lg"
                >
                  {t('admin.dashboard.sections.viewAll')}
                </Link>
              </PermissionWrapper>
            </div>
          </div>
          <div className="overflow-x-auto">
            {isOrdersLoading ? (
              <div className="p-6 space-y-6">
                {[...Array(5)].map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse flex items-center space-x-4 p-4 bg-gradient-to-r from-neutral-100 to-neutral-50 dark:from-neutral-700 dark:to-neutral-800 rounded-xl"
                  >
                    <div className="h-5 bg-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-700 dark:to-purple-700 rounded-full w-20"></div>
                    <div className="h-5 bg-gradient-to-r from-green-200 to-blue-200 dark:from-green-700 dark:to-blue-700 rounded-full w-32"></div>
                    <div className="h-5 bg-gradient-to-r from-purple-200 to-pink-200 dark:from-purple-700 dark:to-pink-700 rounded-full w-24"></div>
                    <div className="h-5 bg-gradient-to-r from-amber-200 to-orange-200 dark:from-amber-700 dark:to-orange-700 rounded-full w-16"></div>
                  </div>
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full table-auto">
                    <thead>
                      <tr className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30">
                        <th className="px-4 py-4 text-left text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
                          {t('admin.dashboard.table.order')}
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
                          {t('admin.dashboard.table.customer')}
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
                          {t('admin.dashboard.table.date')}
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
                          {t('admin.dashboard.table.total')}
                        </th>
                        <th className="px-4 py-4 text-left text-xs font-bold text-neutral-600 dark:text-neutral-300 uppercase tracking-wider whitespace-nowrap">
                          {t('admin.dashboard.table.status')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-700">
                      {recentOrders.map((order, index) => (
                        <tr
                          key={order.id}
                          className="hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 dark:hover:from-blue-900/20 dark:hover:to-purple-900/20 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.01]"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <td className="px-4 py-5 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></div>
                              <span className="text-sm font-bold text-neutral-800 dark:text-neutral-100">
                                #{order.number}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-5 whitespace-nowrap">
                            <div className="flex items-center min-w-0">
                              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mr-2 shadow-lg flex-shrink-0">
                                <span className="text-xs font-bold text-white">
                                  {order.shippingFirstName?.charAt(0) || 'U'}
                                </span>
                              </div>
                              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200 truncate">
                                {order.shippingFirstName} {order.shippingLastName}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-5 whitespace-nowrap text-sm text-neutral-600 dark:text-neutral-300 font-medium">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-4 py-5 whitespace-nowrap">
                            <span className="text-sm font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full whitespace-nowrap">
                              {formatCurrency(order.total)}
                            </span>
                          </td>
                          <td className="px-4 py-5 whitespace-nowrap">
                            <span
                              className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full shadow-sm whitespace-nowrap ${
                                statusColors[order.status]
                              }`}
                            >
                              {t(`admin.dashboard.orderStatus.${order.status}`)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <p className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {t('admin.dashboard.table.noRecentOrders')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="group bg-gradient-to-br from-white via-white to-green-50 dark:from-neutral-800 dark:via-neutral-800 dark:to-green-900/20 rounded-2xl shadow-lg hover:shadow-2xl border border-neutral-200 dark:border-neutral-700 hover:border-green-300 dark:hover:border-green-600 overflow-hidden transform hover:-translate-y-1 transition-all duration-300">
          <div className="px-6 py-5 border-b border-neutral-200 dark:border-neutral-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                  {t('admin.dashboard.sections.topProducts')}
                </h2>
              </div>
              <PermissionWrapper resource="products" action="read">
                <Link
                  to="/admin/products"
                  className="px-4 py-2 text-sm text-green-600 dark:text-green-400 hover:text-white hover:bg-green-600 dark:hover:bg-green-500 font-medium rounded-lg border border-green-200 dark:border-green-600 hover:border-green-600 transition-all duration-200 hover:shadow-lg"
                >
                  {t('admin.dashboard.sections.viewAll')}
                </Link>
              </PermissionWrapper>
            </div>
          </div>
          <div className="p-6">
            {stats?.topProducts && stats.topProducts.length > 0 ? (
              <div className="space-y-5">
                {stats.topProducts.map((item, index) => (
                  <div
                    key={item.product?.id || `product-${index}`}
                    className="flex items-center space-x-4 p-4 rounded-2xl bg-gradient-to-r from-white to-green-50/50 dark:from-neutral-700/50 dark:to-green-900/10 border border-neutral-100 dark:border-neutral-600 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group"
                    style={{ animationDelay: `${index * 150}ms` }}
                  >
                    <div className="flex-shrink-0 relative">
                      <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-600 dark:to-neutral-700 shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                        {item.product?.images?.[0] ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product?.name || 'Product'}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-neutral-500 font-bold text-lg">
                            {item.product?.name?.charAt(0) || '?'}
                          </div>
                        )}
                      </div>
                      <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg ${
                        index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                        index === 1 ? 'bg-gradient-to-r from-gray-300 to-gray-500' :
                        index === 2 ? 'bg-gradient-to-r from-amber-600 to-orange-700' :
                        'bg-gradient-to-r from-green-400 to-green-600'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-neutral-800 dark:text-neutral-100 truncate mb-2">
                        {item.product?.name || 'Unnamed Product'}
                      </p>
                      <div className="flex items-center space-x-4">
                        <span className="px-2 py-1 text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                          {item.totalSold} {t('admin.dashboard.table.sold')}
                        </span>
                        <span className="px-2 py-1 text-xs font-bold text-green-700 dark:text-green-300 bg-green-100 dark:bg-green-900/30 rounded-full">
                          {formatCurrency(item.totalRevenue)}
                        </span>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      <div className="w-1 h-12 bg-gradient-to-b from-green-400 to-emerald-500 rounded-full opacity-20 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="text-neutral-500 dark:text-neutral-400 font-medium">
                  {t('admin.dashboard.table.noProductData')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
