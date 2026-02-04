import React from 'react';
import { Tooltip } from 'antd';
import { HeatmapChartData } from '@/services/analyticsApi';
import useResponsive from '@/hooks/useResponsive';

interface ActivityHeatmapProps {
  data: HeatmapChartData[];
  isLoading?: boolean;
  title?: string;
}

const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({ 
  data, 
  isLoading = false, 
  title = "🔥 Hoạt động theo ngày trong tuần" 
}) => {
  const { isMobile } = useResponsive();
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
            <div className="text-6xl mb-4">🔥</div>
            <p className="text-neutral-500 dark:text-neutral-400">
              Không có dữ liệu hoạt động để hiển thị
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Get max activity for color scaling
  const maxActivity = Math.max(...data.map(d => d.activity));
  const weeks = 5; // 5 weeks
  const days = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  // Get color intensity based on activity level
  const getIntensity = (activity: number) => {
    if (activity === 0) return 0;
    return Math.max(0.1, activity / maxActivity);
  };

  // Get color based on intensity
  const getColor = (intensity: number) => {
    if (intensity === 0) {
      return 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700';
    }
    
    const alpha = Math.min(intensity * 0.8 + 0.2, 1);
    if (intensity < 0.25) {
      return 'bg-green-100 border-green-200 dark:bg-green-900/20 dark:border-green-800';
    } else if (intensity < 0.5) {
      return 'bg-green-200 border-green-300 dark:bg-green-800/30 dark:border-green-700';
    } else if (intensity < 0.75) {
      return 'bg-green-400 border-green-500 dark:bg-green-700/50 dark:border-green-600';
    } else {
      return 'bg-green-600 border-green-700 dark:bg-green-600/70 dark:border-green-500';
    }
  };

  // Organize data by week and day
  const heatmapGrid: HeatmapChartData[][] = [];
  for (let week = 0; week < weeks; week++) {
    heatmapGrid[week] = [];
    for (let day = 0; day < 7; day++) {
      const cellData = data.find(d => d.week === week && d.dayIndex === day);
      heatmapGrid[week][day] = cellData || {
        week,
        day: days[day],
        dayIndex: day,
        activity: 0,
        date: null
      };
    }
  }

  // Calculate stats
  const totalActivity = data.reduce((sum, d) => sum + d.activity, 0);
  const avgDaily = totalActivity / data.filter(d => d.date).length;
  const activeDays = data.filter(d => d.activity > 0).length;

  return (
    <div 
      className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg hover:shadow-2xl p-6 border border-neutral-200 dark:border-neutral-700 transition-all duration-300"
      data-chart-container
      data-chart-title="activity-heatmap"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-2 sm:space-y-0">
        <h3 className="text-lg sm:text-xl font-bold text-neutral-800 dark:text-neutral-100">
          {title}
        </h3>
        <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
          30 ngày qua
        </div>
      </div>

      {/* Day labels */}
      <div className="mb-2 overflow-x-auto">
        <div className="grid grid-cols-8 gap-1 min-w-[280px]">
          <div className="text-xs text-neutral-600 dark:text-neutral-400 p-1 sm:p-2"></div>
          {days.map((day) => (
            <div key={day} className="text-xs text-neutral-600 dark:text-neutral-400 p-1 sm:p-2 text-center">
              {isMobile ? day.slice(0, 1) : day.slice(0, 3)}
            </div>
          ))}
        </div>
      </div>

      {/* Heatmap grid */}
      <div className="space-y-1 mb-6 overflow-x-auto">
        <div className="min-w-[280px]">
          {heatmapGrid.map((week, weekIndex) => (
            <div key={weekIndex} className="grid grid-cols-8 gap-1 mb-1">
              <div className="text-xs text-neutral-600 dark:text-neutral-400 p-1 sm:p-2 flex items-center">
                T{weekIndex + 1}
              </div>
              {week.map((cell, dayIndex) => {
                const intensity = getIntensity(cell.activity);
                const colorClass = getColor(intensity);
                
                return (
                  <Tooltip
                    key={`${weekIndex}-${dayIndex}`}
                    title={
                      <div>
                        <div className="font-semibold">{cell.day}</div>
                        {cell.date && (
                          <div className="text-sm">
                            {new Date(cell.date).toLocaleDateString('vi-VN')}
                          </div>
                        )}
                        <div className="text-sm">
                          {cell.activity} đơn hàng
                        </div>
                      </div>
                    }
                  >
                    <div
                      className={`
                        w-6 h-6 sm:w-8 sm:h-8 rounded-sm border cursor-pointer transition-all duration-200 hover:scale-110
                        ${colorClass}
                      `}
                    />
                  </Tooltip>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
        <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
          Ít hoạt động
        </div>
        <div className="flex items-center justify-center space-x-1">
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-sm bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700"></div>
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-sm bg-green-100 border-green-200 dark:bg-green-900/20 dark:border-green-800"></div>
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-sm bg-green-200 border-green-300 dark:bg-green-800/30 dark:border-green-700"></div>
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-sm bg-green-400 border-green-500 dark:bg-green-700/50 dark:border-green-600"></div>
          <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-sm bg-green-600 border-green-700 dark:bg-green-600/70 dark:border-green-500"></div>
        </div>
        <div className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
          Nhiều hoạt động
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-medium">Tổng hoạt động</div>
          <div className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300">
            {totalActivity}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">TB/ngày</div>
          <div className="text-base sm:text-lg font-bold text-green-700 dark:text-green-300">
            {avgDaily.toFixed(1)}
          </div>
        </div>
        <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
          <div className="text-xs sm:text-sm text-orange-600 dark:text-orange-400 font-medium">Ngày có HĐ</div>
          <div className="text-base sm:text-lg font-bold text-orange-700 dark:text-orange-300">
            {activeDays}
          </div>
        </div>
      </div>

      {/* Peak activity info */}
      {maxActivity > 0 && (
        <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/10 dark:to-blue-900/10 rounded-xl border border-green-200 dark:border-green-800">
          <div className="text-sm">
            <span className="font-semibold text-green-700 dark:text-green-300">🔥 Ngày peak:</span>
            <span className="text-neutral-700 dark:text-neutral-300 ml-2">
              {maxActivity} đơn hàng
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityHeatmap;