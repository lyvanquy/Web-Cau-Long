import React, { useState } from 'react';
import { Switch, Button, Tooltip } from 'antd';
import { ReloadOutlined, DownloadOutlined, FullscreenOutlined } from '@ant-design/icons';

interface ChartFiltersProps {
  onRefresh?: () => void;
  onExport?: (format: 'png' | 'pdf') => void;
  onFullscreen?: () => void;
  loading?: boolean;
  showRevenue?: boolean;
  showOrders?: boolean;
  showDelivered?: boolean;
  onToggleRevenue?: (show: boolean) => void;
  onToggleOrders?: (show: boolean) => void;
  onToggleDelivered?: (show: boolean) => void;
}

const ChartFilters: React.FC<ChartFiltersProps> = ({
  onRefresh,
  onExport,
  onFullscreen,
  loading = false,
  showRevenue = true,
  showOrders = true,
  showDelivered = true,
  onToggleRevenue,
  onToggleOrders,
  onToggleDelivered
}) => {
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  const handleExport = (format: 'png' | 'pdf') => {
    onExport?.(format);
    setExportDropdownOpen(false);
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700">
      {/* Chart Display Options */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🎛️</span>
          <span className="font-semibold text-neutral-800 dark:text-neutral-100">
            Tùy chọn hiển thị:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={showRevenue}
              onChange={onToggleRevenue}
              size="small"
              disabled={loading}
            />
            <span className="text-sm text-neutral-600 dark:text-neutral-400 flex items-center space-x-1">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span>Doanh thu</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={showOrders}
              onChange={onToggleOrders}
              size="small"
              disabled={loading}
            />
            <span className="text-sm text-neutral-600 dark:text-neutral-400 flex items-center space-x-1">
              <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
              <span>Đơn hàng</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              checked={showDelivered}
              onChange={onToggleDelivered}
              size="small"
              disabled={loading}
            />
            <span className="text-sm text-neutral-600 dark:text-neutral-400 flex items-center space-x-1">
              <span className="w-3 h-3 bg-purple-500 rounded-full"></span>
              <span>Đã giao</span>
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        <Tooltip title="Làm mới dữ liệu">
          <Button
            icon={<ReloadOutlined />}
            onClick={onRefresh}
            loading={loading}
            className="flex items-center"
          >
            Làm mới
          </Button>
        </Tooltip>

        <div className="relative">
          <Tooltip title="Xuất biểu đồ">
            <Button
              icon={<DownloadOutlined />}
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              disabled={loading}
              className="flex items-center"
            >
              Xuất
            </Button>
          </Tooltip>

          {exportDropdownOpen && (
            <div className="absolute top-full right-0 mt-1 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg shadow-lg z-10 min-w-[120px]">
              <div className="py-2">
                <button
                  onClick={() => handleExport('png')}
                  className="w-full px-3 py-2 text-left text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center space-x-2"
                >
                  <span>🖼️</span>
                  <span>PNG</span>
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  className="w-full px-3 py-2 text-left text-sm text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-700 flex items-center space-x-2"
                >
                  <span>📄</span>
                  <span>PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <Tooltip title="Toàn màn hình">
          <Button
            icon={<FullscreenOutlined />}
            onClick={onFullscreen}
            disabled={loading}
            className="flex items-center"
          />
        </Tooltip>
      </div>

      {/* Click outside to close dropdown */}
      {exportDropdownOpen && (
        <div
          className="fixed inset-0 z-[5]"
          onClick={() => setExportDropdownOpen(false)}
        />
      )}
    </div>
  );
};

export default ChartFilters;