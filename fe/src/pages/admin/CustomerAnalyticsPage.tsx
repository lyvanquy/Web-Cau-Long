import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import PermissionWrapper from '@/components/common/PermissionWrapper';
import { useGetCustomerAnalyticsQuery, useGetCohortAnalysisQuery } from '@/services/analyticsApi';
import CustomerLTVTable from '@/components/analytics/CustomerLTVTable';
import CustomerSegmentChart from '@/components/analytics/CustomerSegmentChart';
import CustomerGrowthChart from '@/components/analytics/CustomerGrowthChart';
import PurchaseFrequencyChart from '@/components/analytics/PurchaseFrequencyChart';
import CohortAnalysisChart from '@/components/analytics/CohortAnalysisChart';
import ErrorBoundary from '@/components/analytics/ErrorBoundary';
import ErrorHandler from '@/components/analytics/ErrorHandler';
import ProgressiveLoader from '@/components/analytics/ProgressiveLoader';
import { exportService, ExportFormat } from '@/services/exportService';

const CustomerAnalyticsPage: React.FC = () => {
  const { t } = useTranslation();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  
  const { 
    data: customerData, 
    isLoading, 
    error,
    refetch 
  } = useGetCustomerAnalyticsQuery();

  const { 
    data: cohortData, 
    isLoading: isCohortLoading, 
    error: cohortError,
    refetch: refetchCohort 
  } = useGetCohortAnalysisQuery();

  // Progressive loading stages for customer analytics
  const loadingStages = [
    { id: 'auth', label: 'Kiểm tra quyền advanced analytics...', duration: 800, icon: '🔐' },
    { id: 'ltv', label: 'Tính toán Customer LTV...', duration: 1500, icon: '👑' },
    { id: 'segments', label: 'Phân tích phân khúc khách hàng...', duration: 1200, icon: '📊' },
    { id: 'growth', label: 'Phân tích tăng trưởng...', duration: 1000, icon: '📈' },
    { id: 'frequency', label: 'Phân tích tần suất mua hàng...', duration: 900, icon: '🛒' },
    { id: 'cohort', label: 'Phân tích Cohort Retention...', duration: 1200, icon: '🔥' },
  ];

  // Export action handlers
  const handleRefresh = () => {
    refetch();
    refetchCohort();
  };

  const handleExport = async (format: ExportFormat) => {
    try {
      // Export tất cả customer analytics charts
      await exportService.exportAllCharts(format, 'Customer Analytics');
      setShowExportMenu(false); // Đóng menu sau khi export
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleFullscreen = () => {
    try {
      // Fullscreen cho toàn bộ customer analytics page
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

  // Handle click outside to close export menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };

    if (showExportMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showExportMenu]);

  // Show progressive loading for initial load
  if (isLoading && isCohortLoading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ProgressiveLoader 
          stages={loadingStages}
          isLoading={true}
          showProgress={true}
          showLabels={true}
        />
      </div>
    );
  }

  if (error && cohortError) {
    return (
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ErrorHandler
          error={error}
          onRetry={() => {
            refetch();
            refetchCohort();
          }}
          title="Lỗi tải Phân Tích Khách Hàng"
        />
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
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-800 dark:text-neutral-100 bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 bg-clip-text text-transparent">
                👑 Phân Tích Khách Hàng
              </h1>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm sm:text-base lg:text-lg">
                Phân tích chi tiết về giá trị khách hàng, phân khúc và hành vi mua sắm
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 bg-white dark:bg-neutral-800 px-3 sm:px-4 py-2 rounded-full shadow-sm border border-neutral-200 dark:border-neutral-700">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  <span>Phân Tích Nâng Cao</span>
                </div>
              </div>
              
              {/* Export Actions */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleRefresh}
                  disabled={isLoading || isCohortLoading}
                  className="px-3 py-2 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition-colors disabled:opacity-50"
                  title="Làm mới dữ liệu"
                >
                  🔄
                </button>
                
                {/* Export Dropdown */}
                <div className="relative" ref={exportMenuRef}>
                  <button
                    onClick={() => setShowExportMenu(!showExportMenu)}
                    disabled={isLoading || isCohortLoading}
                    className="px-3 py-2 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-green-600 dark:hover:text-green-400 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:border-green-300 dark:hover:border-green-600 transition-colors disabled:opacity-50 flex items-center space-x-1"
                    title="Xuất báo cáo"
                  >
                    <span>📤</span>
                    <span className="hidden sm:inline">Xuất</span>
                    <svg 
                      className={`w-3 h-3 transition-transform ${showExportMenu ? 'rotate-180' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-neutral-800 rounded-lg shadow-lg border border-neutral-200 dark:border-neutral-700 z-50">
                      <div className="py-2">
                        <button
                          onClick={() => handleExport('png')}
                          className="w-full text-left px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center space-x-3"
                        >
                          <span className="text-green-500">📷</span>
                          <div>
                            <div className="font-medium">Xuất PNG</div>
                            <div className="text-xs text-neutral-500">Hình ảnh chất lượng cao</div>
                          </div>
                        </button>
                        
                        
                        <button
                          onClick={() => handleExport('pdf')}
                          className="w-full text-left px-4 py-2 text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center space-x-3"
                        >
                          <span className="text-red-500">📄</span>
                          <div>
                            <div className="font-medium">Xuất PDF</div>
                            <div className="text-xs text-neutral-500">Báo cáo đầy đủ</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={handleFullscreen}
                  className="px-3 py-2 text-xs sm:text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                  title="Toàn màn hình"
                >
                  🔍
                </button>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-gradient-to-br from-white via-purple-50 to-purple-100 dark:from-neutral-800 dark:via-purple-900/20 dark:to-purple-900/30 rounded-2xl shadow-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm sm:text-base font-bold text-neutral-800 dark:text-neutral-100">
                  📊 Tổng khách hàng
                </h3>
                <div className="p-2 bg-purple-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-purple-700 dark:text-purple-300">
                {customerData?.data?.summary?.totalCustomers || 0}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white via-blue-50 to-blue-100 dark:from-neutral-800 dark:via-blue-900/20 dark:to-blue-900/30 rounded-2xl shadow-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm sm:text-base font-bold text-neutral-800 dark:text-neutral-100">
                  🎯 Phân khúc
                </h3>
                <div className="p-2 bg-blue-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-blue-700 dark:text-blue-300">
                {customerData?.data?.summary?.totalSegments || 0}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white via-green-50 to-green-100 dark:from-neutral-800 dark:via-green-900/20 dark:to-green-900/30 rounded-2xl shadow-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm sm:text-base font-bold text-neutral-800 dark:text-neutral-100">
                  📈 Khách hàng mới (30 ngày)
                </h3>
                <div className="p-2 bg-green-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-green-700 dark:text-green-300">
                +{customerData?.data?.customerGrowth?.newCustomers || 0}
              </div>
            </div>

            <div className="bg-gradient-to-br from-white via-orange-50 to-orange-100 dark:from-neutral-800 dark:via-orange-900/20 dark:to-orange-900/30 rounded-2xl shadow-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm sm:text-base font-bold text-neutral-800 dark:text-neutral-100">
                  🔄 Khách hàng quay lại
                </h3>
                <div className="p-2 bg-orange-500 rounded-lg">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-bold text-orange-700 dark:text-orange-300">
                {customerData?.data?.customerGrowth?.returningCustomers || 0}
              </div>
            </div>
          </div>

          {/* Customer LTV Table - Full width */}
          <ErrorBoundary
            fallback={
              <ErrorHandler
                error={null}
                title="Lỗi hiển thị bảng Customer LTV"
              />
            }
          >
            <CustomerLTVTable 
              data={customerData?.data?.customerLTV || []}
              isLoading={isLoading}
              title="👑 Khách Hàng Có Giá Trị Cao Nhất"
            />
          </ErrorBoundary>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Customer Segments Chart */}
            <ErrorBoundary
              fallback={
                <ErrorHandler
                  error={null}
                  title="Lỗi hiển thị biểu đồ phân khúc"
                />
              }
            >
              <CustomerSegmentChart 
                data={customerData?.data?.customerSegments || []}
                isLoading={isLoading}
                title="🎯 Phân khúc khách hàng"
                type="pie"
              />
            </ErrorBoundary>

            {/* Purchase Frequency Chart */}
            <ErrorBoundary
              fallback={
                <ErrorHandler
                  error={null}
                  title="Lỗi hiển thị biểu đồ tần suất"
                />
              }
            >
              <PurchaseFrequencyChart 
                data={customerData?.data?.purchaseFrequency || []}
                isLoading={isLoading}
                title="🛒 Tần suất mua hàng"
                type="bar"
              />
            </ErrorBoundary>
          </div>

          {/* Customer Growth Chart - Full width */}
          <ErrorBoundary
            fallback={
              <ErrorHandler
                error={null}
                title="Lỗi hiển thị biểu đồ tăng trưởng"
              />
            }
          >
            <CustomerGrowthChart 
              monthlyData={customerData?.data?.monthlyGrowth || []}
              growthStats={customerData?.data?.customerGrowth || { newCustomers: 0, returningCustomers: 0, totalActive: 0 }}
              isLoading={isLoading}
              title="📈 Tăng trưởng khách hàng theo tháng"
            />
          </ErrorBoundary>

          {/* Cohort Analysis Section */}
          <ErrorBoundary
            fallback={
              <ErrorHandler
                error={cohortError}
                onRetry={refetchCohort}
                title="Lỗi hiển thị Phân Tích Cohort"
              />
            }
          >
            <CohortAnalysisChart 
              cohorts={cohortData?.data?.cohorts || []}
              overallMetrics={cohortData?.data?.overallMetrics || {
                totalCohorts: 0,
                totalUsers: 0,
                avgRetentionMonth1: '0.0',
                avgRetentionMonth3: '0.0',
                avgRetentionMonth6: '0.0',
                avgRetentionMonth12: '0.0'
              }}
              heatmapData={cohortData?.data?.heatmapData || []}
              isLoading={isCohortLoading}
              title="🔥 Phân Tích Cohort - Độ Giữ Chân Khách Hàng"
            />
          </ErrorBoundary>

        </div>
      </div>
    </ErrorBoundary>
  );
};

export default CustomerAnalyticsPage;