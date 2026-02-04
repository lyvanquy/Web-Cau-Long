import React, { useState } from 'react';
import { CohortData, CohortOverallMetrics, CohortHeatmapData } from '@/services/analyticsApi';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import useResponsive from '@/hooks/useResponsive';

interface CohortAnalysisChartProps {
  cohorts: CohortData[];
  overallMetrics: CohortOverallMetrics;
  heatmapData: CohortHeatmapData[];
  isLoading?: boolean;
  title?: string;
}

const CohortAnalysisChart: React.FC<CohortAnalysisChartProps> = ({
  cohorts,
  overallMetrics,
  heatmapData,
  isLoading = false,
  title = "🔥 Phân Tích Cohort - Bản đồ Retention"
}) => {
  const { isMobile } = useResponsive();
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'heatmap' | 'table'>('heatmap');

  if (isLoading) {
    return <LoadingSkeleton type="chart" />;
  }

  if (!cohorts || cohorts.length === 0) {
    return (
      <EmptyState
        type="no-data"
        title="Chưa có dữ liệu Cohort"
        description="Hệ thống chưa có đủ dữ liệu để phân tích retention theo cohort. Cần có ít nhất 2 tháng dữ liệu."
        illustration="chart"
        action={{
          label: 'Refresh dữ liệu',
          onClick: () => window.location.reload(),
          icon: '🔄'
        }}
      />
    );
  }

  // Prepare heatmap grid data
  const maxPeriods = Math.max(...cohorts.map(c => c.retentionPercentages.length));
  const periods = Array.from({ length: maxPeriods }, (_, i) => i);

  // Color intensity based on retention percentage
  const getHeatmapColor = (value: number): string => {
    if (value >= 80) return 'bg-green-600';
    if (value >= 60) return 'bg-green-500';
    if (value >= 40) return 'bg-yellow-500';
    if (value >= 20) return 'bg-orange-500';
    if (value >= 10) return 'bg-red-500';
    return 'bg-gray-300';
  };

  const getTextColor = (value: number): string => {
    return value >= 40 ? 'text-white' : 'text-gray-800';
  };

  // Render heatmap view
  const renderHeatmapView = () => (
    <div className="space-y-4">
      {/* Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">Tổng Nhóm</div>
          <div className="text-lg font-bold text-blue-700 dark:text-blue-300">
            {overallMetrics.totalCohorts}
          </div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <div className="text-xs text-green-600 dark:text-green-400 font-medium">Retention T1</div>
          <div className="text-lg font-bold text-green-700 dark:text-green-300">
            {overallMetrics.avgRetentionMonth1}%
          </div>
        </div>
        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
          <div className="text-xs text-yellow-600 dark:text-yellow-400 font-medium">Retention T3</div>
          <div className="text-lg font-bold text-yellow-700 dark:text-yellow-300">
            {overallMetrics.avgRetentionMonth3}%
          </div>
        </div>
        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <div className="text-xs text-purple-600 dark:text-purple-400 font-medium">Retention T12</div>
          <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
            {overallMetrics.avgRetentionMonth12}%
          </div>
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-full">
          {/* Header row with periods */}
          <div className="flex mb-2">
            <div className="w-24 text-xs font-semibold text-gray-600 dark:text-gray-400 p-2">
              Nhóm
            </div>
            {periods.map(period => (
              <div 
                key={period} 
                className="w-16 text-xs font-semibold text-gray-600 dark:text-gray-400 p-2 text-center"
              >
                T{period}
              </div>
            ))}
          </div>

          {/* Cohort rows */}
          {cohorts.map((cohort, cohortIndex) => (
            <div 
              key={cohort.cohort} 
              className={`flex items-center mb-1 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors cursor-pointer ${
                selectedCohort === cohort.cohort ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
              onClick={() => setSelectedCohort(selectedCohort === cohort.cohort ? null : cohort.cohort)}
            >
              {/* Cohort label */}
              <div className="w-24 text-xs font-medium text-gray-800 dark:text-gray-200 p-2 truncate">
                {cohort.cohort}
                <div className="text-xs text-gray-500">
                  {cohort.cohortSize} users
                </div>
              </div>

              {/* Retention cells */}
              {periods.map(period => {
                const percentage = parseFloat(cohort.retentionPercentages[period] || '0');
                const count = cohort.retentionCounts[period] || 0;
                
                return (
                  <div
                    key={`${cohort.cohort}-${period}`}
                    className={`w-16 h-12 flex flex-col items-center justify-center text-xs font-bold rounded m-1 transition-all hover:scale-105 ${
                      getHeatmapColor(percentage)
                    } ${getTextColor(percentage)}`}
                    title={`Nhóm ${cohort.cohort}, Tháng ${period}: ${percentage}% (${count} người)`}
                  >
                    <div>{percentage.toFixed(0)}%</div>
                    {!isMobile && (
                      <div className="text-xs opacity-75">{count}</div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render table view
  const renderTableView = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Nhóm
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Size
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              T1
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              T3
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              T6
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              T12
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
          {cohorts.map((cohort) => (
            <tr key={cohort.cohort} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                {cohort.cohort}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {cohort.cohortSize}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                {cohort.retentionPercentages[1] || '0.0'}%
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                {cohort.retentionPercentages[3] || '0.0'}%
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                {cohort.retentionPercentages[6] || '0.0'}%
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                {cohort.retentionPercentages[12] || '0.0'}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="cohort-analysis-chart"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('heatmap')}
            className={`px-3 py-1 text-xs rounded-lg transition-colors ${
              viewMode === 'heatmap' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            🔥 Heatmap
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-1 text-xs rounded-lg transition-colors ${
              viewMode === 'table' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            📋 Table
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'heatmap' ? renderHeatmapView() : renderTableView()}

      {/* Legend */}
      <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-xl">
        <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3">
          💡 Giải thích Cohort Analysis
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div>
            <p><strong>Cohort:</strong> Nhóm khách hàng đăng ký cùng tháng</p>
            <p><strong>T0:</strong> Tháng đăng ký (100% retention)</p>
            <p><strong>T1, T3, T6:</strong> Retention sau 1, 3, 6 tháng</p>
          </div>
          <div>
            <p><strong>Màu sắc:</strong></p>
            <div className="flex items-center space-x-2 mt-1">
              <div className="w-4 h-4 bg-green-600 rounded"></div>
              <span>Excellent (&gt;60%)</span>
              <div className="w-4 h-4 bg-yellow-500 rounded ml-2"></div>
              <span>Good (20-60%)</span>
              <div className="w-4 h-4 bg-red-500 rounded ml-2"></div>
              <span>Poor (&lt;20%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Cohort Details */}
      {selectedCohort && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
          {(() => {
            const cohort = cohorts.find(c => c.cohort === selectedCohort);
            if (!cohort) return null;
            
            return (
              <div>
                <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  📊 Chi tiết Nhóm {cohort.cohort}
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div>
                    <span className="text-blue-600 dark:text-blue-400">Kích thước:</span>
                    <div className="font-bold text-blue-800 dark:text-blue-200">{cohort.cohortSize} users</div>
                  </div>
                  <div>
                    <span className="text-blue-600 dark:text-blue-400">Retention T1:</span>
                    <div className="font-bold text-blue-800 dark:text-blue-200">{cohort.retentionPercentages[1] || '0.0'}%</div>
                  </div>
                  <div>
                    <span className="text-blue-600 dark:text-blue-400">Retention T6:</span>
                    <div className="font-bold text-blue-800 dark:text-blue-200">{cohort.retentionPercentages[6] || '0.0'}%</div>
                  </div>
                  <div>
                    <span className="text-blue-600 dark:text-blue-400">Retention T12:</span>
                    <div className="font-bold text-blue-800 dark:text-blue-200">{cohort.retentionPercentages[12] || '0.0'}%</div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};

export default CohortAnalysisChart;