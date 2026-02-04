import React from 'react';

interface LoadingSkeletonProps {
  type?: 'chart' | 'stats' | 'heatmap' | 'table';
  count?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ type = 'chart', count = 1 }) => {
  // Chart skeleton
  const ChartSkeleton = () => (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 animate-pulse">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <div className="h-5 sm:h-6 bg-neutral-200 dark:bg-neutral-700 rounded w-40 sm:w-48"></div>
        <div className="flex space-x-2">
          <div className="h-3 w-3 sm:h-4 sm:w-4 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
          <div className="h-3 sm:h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-12 sm:w-16"></div>
        </div>
      </div>
      
      {/* Chart area */}
      <div className="h-64 sm:h-80 bg-neutral-100 dark:bg-neutral-700 rounded-xl mb-4 sm:mb-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-pulse-wave"></div>
        {/* Simulated chart bars */}
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 right-2 sm:right-4 flex items-end justify-between">
          {[...Array(7)].map((_, i) => (
            <div 
              key={i}
              className="bg-neutral-300 dark:bg-neutral-600 rounded-t"
              style={{ 
                width: '12%', 
                height: `${Math.random() * 60 + 20}%`,
                animationDelay: `${i * 0.1}s`
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="text-center p-3 bg-neutral-50 dark:bg-neutral-700 rounded-xl">
            <div className="h-3 sm:h-4 bg-neutral-200 dark:bg-neutral-600 rounded w-14 sm:w-16 mx-auto mb-2"></div>
            <div className="h-5 sm:h-6 bg-neutral-200 dark:bg-neutral-600 rounded w-10 sm:w-12 mx-auto"></div>
          </div>
        ))}
      </div>
    </div>
  );

  // Stats cards skeleton
  const StatsSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white dark:bg-neutral-800 rounded-2xl p-4 sm:p-6 border border-neutral-200 dark:border-neutral-700 animate-pulse">
          <div className="flex items-start justify-between mb-3 sm:mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl"></div>
            <div className="text-right">
              <div className="h-3 sm:h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-16 sm:w-20 mb-1"></div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-6 sm:h-8 bg-neutral-200 dark:bg-neutral-700 rounded w-14 sm:w-16"></div>
            <div className="h-3 sm:h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-20 sm:w-24"></div>
          </div>
          <div className="mt-3 h-1 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
        </div>
      ))}
    </div>
  );

  // Heatmap skeleton
  const HeatmapSkeleton = () => (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-6 border border-neutral-200 dark:border-neutral-700 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="h-6 bg-neutral-200 dark:bg-neutral-700 rounded w-64"></div>
        <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-20"></div>
      </div>
      
      {/* Day labels */}
      <div className="mb-2">
        <div className="grid grid-cols-8 gap-1">
          <div></div>
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-8"></div>
          ))}
        </div>
      </div>
      
      {/* Heatmap grid */}
      <div className="space-y-1 mb-6">
        {[...Array(5)].map((week) => (
          <div key={week} className="grid grid-cols-8 gap-1">
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-6"></div>
            {[...Array(7)].map((_, day) => (
              <div key={day} className="w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-sm"></div>
            ))}
          </div>
        ))}
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="text-center p-3 bg-neutral-50 dark:bg-neutral-700 rounded-xl">
            <div className="h-3 sm:h-4 bg-neutral-200 dark:bg-neutral-600 rounded w-14 sm:w-16 mx-auto mb-2"></div>
            <div className="h-5 sm:h-6 bg-neutral-200 dark:bg-neutral-600 rounded w-10 sm:w-12 mx-auto"></div>
          </div>
        ))}
      </div>
    </div>
  );

  // Table skeleton
  const TableSkeleton = () => (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-6 border border-neutral-200 dark:border-neutral-700 animate-pulse">
      {/* Header */}
      <div className="h-6 bg-neutral-200 dark:bg-neutral-700 rounded w-48 mb-6"></div>
      
      {/* Table header */}
      <div className="grid grid-cols-4 gap-4 mb-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
        ))}
      </div>
      
      {/* Table rows */}
      {[...Array(5)].map((_, i) => (
        <div key={i} className="grid grid-cols-4 gap-4 mb-3">
          {[...Array(4)].map((_, j) => (
            <div key={j} className="h-4 bg-neutral-100 dark:bg-neutral-700 rounded"></div>
          ))}
        </div>
      ))}
    </div>
  );

  const skeletonComponents = {
    chart: ChartSkeleton,
    stats: StatsSkeleton,
    heatmap: HeatmapSkeleton,
    table: TableSkeleton,
  };

  const SkeletonComponent = skeletonComponents[type];

  return (
    <>
      {[...Array(count)].map((_, i) => (
        <SkeletonComponent key={i} />
      ))}
      
      <style>{`
        @keyframes pulse-wave {
          0% {
            transform: translateX(-100%) skewX(-12deg);
          }
          100% {
            transform: translateX(200%) skewX(-12deg);
          }
        }
        
        .animate-pulse-wave {
          animation: pulse-wave 2s infinite;
        }
      `}</style>
    </>
  );
};

export default LoadingSkeleton;