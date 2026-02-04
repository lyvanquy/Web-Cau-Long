import React, { useState } from 'react';
import { useGetBasicAnalyticsQuery, useGetChartDataQuery, useGetEnhancedChartDataQuery } from '@/services/analyticsApi';
import RevenueChart from '@/components/analytics/RevenueChart';
import OrdersChart from '@/components/analytics/OrdersChart';
import DateRangePicker from '@/components/analytics/DateRangePicker';
import StatsCards from '@/components/analytics/StatsCards';
import ChartFilters from '@/components/analytics/ChartFilters';
import MonthlyBarChart from '@/components/analytics/MonthlyBarChart';
import StatusPieChart from '@/components/analytics/StatusPieChart';
import ActivityHeatmap from '@/components/analytics/ActivityHeatmap';
import ErrorBoundary from '@/components/analytics/ErrorBoundary';
import ErrorHandler from '@/components/analytics/ErrorHandler';
import { exportService, ExportFormat } from '@/services/exportService';

const AnalyticsPage: React.FC = () => {
  
  // Date range state - Default to last 7 days
  const [dateRange, setDateRange] = useState<{startDate: string | null, endDate: string | null}>(() => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 6); // 7 days total (including today)
    
    return {
      startDate: startDate.toISOString().split('T')[0], // YYYY-MM-DD format
      endDate: endDate.toISOString().split('T')[0]
    };
  });

  // Chart display options
  const [chartOptions, setChartOptions] = useState({
    showRevenue: true,
    showOrders: true,
    showDelivered: true
  });

  // Fetch analytics data
  const { 
    data: basicAnalytics, 
    isLoading: isBasicLoading, 
    error: basicError 
  } = useGetBasicAnalyticsQuery();

  const { 
    data: chartData, 
    isLoading: isChartLoading, 
    error: chartError,
    refetch: refetchChartData
  } = useGetChartDataQuery(
    dateRange.startDate && dateRange.endDate 
      ? { startDate: dateRange.startDate, endDate: dateRange.endDate }
      : undefined
  );

  // Enhanced charts data
  const {
    data: enhancedData,
    isLoading: isEnhancedLoading,
    error: enhancedError,
    refetch: refetchEnhancedData
  } = useGetEnhancedChartDataQuery(
    dateRange.startDate && dateRange.endDate 
      ? { startDate: dateRange.startDate, endDate: dateRange.endDate }
      : undefined
  );

  // Handle date range changes
  const handleDateRangeChange = (startDate: string | null, endDate: string | null) => {
    setDateRange({ startDate, endDate });
    // RTK Query will automatically refetch with new params
  };

  // Chart action handlers
  const handleRefresh = () => {
    refetchChartData();
    refetchEnhancedData();
  };

  const handleExport = async (format: ExportFormat) => {
    try {
      // Export tất cả charts hiển thị
      await exportService.exportAllCharts(format);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleFullscreen = () => {
    try {
      // Fullscreen cho toàn bộ analytics page
      const element = document.documentElement;
      
      if (!document.fullscreenElement) {
        // Enter fullscreen
        if (element.requestFullscreen) {
          element.requestFullscreen();
        } else if ((element as any).webkitRequestFullscreen) {
          (element as any).webkitRequestFullscreen();
        } else if ((element as any).msRequestFullscreen) {
          (element as any).msRequestFullscreen();
        }
      } else {
        // Exit fullscreen
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) {
          (document as any).msExitFullscreen();
        }
      }
    } catch (error) {
      console.error('Fullscreen failed:', error);
    }
  };

  // Simple loading state for initial load
  if (isBasicLoading && isChartLoading && isEnhancedLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              📊 Đang tải Bảng Điều Khiển Phân Tích
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400">
              Vui lòng đợi trong giây lát...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 animate-fadeIn">
        <div className="space-y-6 sm:space-y-8">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-800 dark:text-neutral-100 bg-gradient-to-r from-blue-600 via-purple-600 to-green-600 bg-clip-text text-transparent">
                📊 Bảng Điều Khiển Phân Tích
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm sm:text-base lg:text-lg">
                Tổng quan doanh thu, đơn hàng, khách hàng và sản phẩm bán chạy
              </p>
            </div>
            <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 sm:px-4 py-2 rounded-full shadow-sm border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Mô-đun Phân Tích Hoạt Động</span>
              </div>
            </div>
          </div>

        {/* Date Range Picker */}
        <div className="space-y-4">
          <DateRangePicker 
            onDateRangeChange={handleDateRangeChange}
            loading={isChartLoading}
            defaultRange={
              dateRange.startDate && dateRange.endDate 
                ? [dateRange.startDate, dateRange.endDate]
                : undefined
            }
          />
          
          {/* Current Date Range Indicator */}
          {dateRange.startDate && dateRange.endDate && (
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                Đang xem dữ liệu từ {new Date(dateRange.startDate).toLocaleDateString('vi-VN')} đến {new Date(dateRange.endDate).toLocaleDateString('vi-VN')}
                {(() => {
                  const start = new Date(dateRange.startDate);
                  const end = new Date(dateRange.endDate);
                  
                  // Check if this is default 7-day range
                  const defaultEnd = new Date();
                  const defaultStart = new Date();
                  defaultStart.setDate(defaultEnd.getDate() - 6);
                  
                  if (start.toDateString() === defaultStart.toDateString() && 
                      end.toDateString() === defaultEnd.toDateString()) {
                    return <span className="ml-2 text-xs opacity-75">(7 ngày gần nhất)</span>;
                  }
                  return null;
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Stats Overview */}
        <StatsCards 
          summary={chartData?.data?.summary}
          period={chartData?.data?.period}
          isLoading={isChartLoading}
        />

        {/* Charts Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
              📊 Biểu đồ phân tích
            </h2>
          </div>

          {/* Chart Filters */}
          <ChartFilters 
            onRefresh={handleRefresh}
            onExport={handleExport}
            onFullscreen={handleFullscreen}
            loading={isChartLoading || isEnhancedLoading}
            showRevenue={chartOptions.showRevenue}
            showOrders={chartOptions.showOrders}
            showDelivered={chartOptions.showDelivered}
            onToggleRevenue={(show) => setChartOptions(prev => ({ ...prev, showRevenue: show }))}
            onToggleOrders={(show) => setChartOptions(prev => ({ ...prev, showOrders: show }))}
            onToggleDelivered={(show) => setChartOptions(prev => ({ ...prev, showDelivered: show }))}
          />
          
          <div className="space-y-6">
            {/* Revenue Chart - Full width */}
            <ErrorBoundary
              fallback={
                <ErrorHandler
                  error={chartError}
                  onRetry={refetchChartData}
                  title="Lỗi tải biểu đồ doanh thu"
                />
              }
            >
              <RevenueChart 
                data={chartData?.data?.chartData || []}
                isLoading={isChartLoading}
                title="💰 Doanh thu & Đơn hàng"
                chartOptions={chartOptions}
              />
            </ErrorBoundary>
            
            {/* Orders Chart - Full width */}
            <ErrorBoundary
              fallback={
                <ErrorHandler
                  error={chartError}
                  onRetry={refetchChartData}
                  title="Lỗi tải biểu đồ đơn hàng"
                />
              }
            >
              <OrdersChart 
                data={chartData?.data?.chartData || []}
                isLoading={isChartLoading}
                title="📦 Chi tiết đơn hàng"
                chartOptions={chartOptions}
              />
            </ErrorBoundary>
          </div>

          {/* Enhanced Charts Section */}
          <ErrorBoundary
            fallback={
              <ErrorHandler
                error={enhancedError}
                onRetry={refetchEnhancedData}
                title="Lỗi tải biểu đồ nâng cao"
              />
            }
          >
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">
                🚀 Biểu đồ nâng cao
              </h2>
              
              <div className="space-y-6">
                {/* Monthly Bar Chart - Full width */}
                <MonthlyBarChart 
                  data={enhancedData?.data?.monthlyChart || []}
                  isLoading={isEnhancedLoading}
                  title="📊 Thống kê theo tháng"
                />
                
                {/* Status Pie Chart - Full width */}
                <StatusPieChart 
                  data={enhancedData?.data?.statusChart || []}
                  isLoading={isEnhancedLoading}
                  title="🥧 Phân bố trạng thái"
                />
              </div>

              {/* Activity Heatmap - Full width */}
              <ActivityHeatmap 
                data={enhancedData?.data?.heatmapChart || []}
                isLoading={isEnhancedLoading}
                title="🔥 Hoạt động theo ngày"
              />
            </div>
          </ErrorBoundary>

          {/* Error handling */}
          {(chartError || basicError || enhancedError) && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
              <div className="flex items-center space-x-3">
                <div className="text-red-500 text-2xl">⚠️</div>
                <div>
                  <h3 className="font-bold text-red-800 dark:text-red-200">Lỗi tải dữ liệu</h3>
                  <p className="text-red-600 dark:text-red-300 text-sm">
                    Không thể tải dữ liệu thống kê. Vui lòng thử lại sau.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
    </ErrorBoundary>
  );
};

export default AnalyticsPage;