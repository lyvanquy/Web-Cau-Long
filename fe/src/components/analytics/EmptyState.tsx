import React from 'react';
import { Button } from 'antd';
import { PlusOutlined, ReloadOutlined, FilterOutlined } from '@ant-design/icons';

interface EmptyStateProps {
  type?: 'no-data' | 'no-results' | 'no-permissions' | 'first-time';
  title?: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    type?: 'primary' | 'default';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
  illustration?: 'chart' | 'search' | 'lock' | 'welcome' | 'filter';
}

const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'no-data',
  title,
  description,
  action,
  secondaryAction,
  illustration
}) => {
  // Default configurations based on type
  const getConfig = () => {
    switch (type) {
      case 'no-data':
        return {
          title: title || 'Chưa có dữ liệu',
          description: description || 'Hệ thống chưa có dữ liệu để hiển thị biểu đồ.',
          illustration: illustration || 'chart',
          emoji: '📊'
        };
      case 'no-results':
        return {
          title: title || 'Không tìm thấy kết quả',
          description: description || 'Không có dữ liệu nào phù hợp với bộ lọc đã chọn.',
          illustration: illustration || 'search',
          emoji: '🔍'
        };
      case 'no-permissions':
        return {
          title: title || 'Không có quyền truy cập',
          description: description || 'Bạn không có quyền xem dữ liệu này. Liên hệ admin để được cấp quyền.',
          illustration: illustration || 'lock',
          emoji: '🔒'
        };
      case 'first-time':
        return {
          title: title || 'Chào mừng đến Analytics!',
          description: description || 'Đây là trang thống kê của bạn. Dữ liệu sẽ xuất hiện khi có hoạt động.',
          illustration: illustration || 'welcome',
          emoji: '🎉'
        };
      default:
        return {
          title: title || 'Trống',
          description: description || 'Không có nội dung để hiển thị.',
          illustration: illustration || 'chart',
          emoji: '📋'
        };
    }
  };

  const config = getConfig();

  // Illustrations
  const illustrations = {
    chart: (
      <div className="relative">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl flex items-center justify-center mb-4">
          <div className="text-6xl">{config.emoji}</div>
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-neutral-200 dark:bg-neutral-700 rounded-full"></div>
        <div className="absolute -top-2 -left-2 w-6 h-6 bg-neutral-300 dark:bg-neutral-600 rounded-full"></div>
      </div>
    ),
    search: (
      <div className="relative">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-orange-100 to-orange-200 dark:from-orange-900/20 dark:to-orange-800/20 rounded-2xl flex items-center justify-center mb-4">
          <div className="text-6xl">{config.emoji}</div>
        </div>
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-orange-400 dark:bg-orange-600 rounded-full animate-ping"></div>
      </div>
    ),
    lock: (
      <div className="relative">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/20 dark:to-red-800/20 rounded-2xl flex items-center justify-center mb-4">
          <div className="text-6xl">{config.emoji}</div>
        </div>
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-6 h-2 bg-red-400 dark:bg-red-600 rounded-full"></div>
      </div>
    ),
    welcome: (
      <div className="relative">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900/20 dark:to-green-800/20 rounded-2xl flex items-center justify-center mb-4">
          <div className="text-6xl">{config.emoji}</div>
        </div>
        <div className="absolute -top-3 -right-3 animate-bounce">
          <div className="w-8 h-8 bg-yellow-400 dark:bg-yellow-500 rounded-full flex items-center justify-center">
            <span className="text-lg">✨</span>
          </div>
        </div>
      </div>
    ),
    filter: (
      <div className="relative">
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/20 dark:to-purple-800/20 rounded-2xl flex items-center justify-center mb-4">
          <div className="text-6xl">🔎</div>
        </div>
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-2">
          <FilterOutlined className="text-purple-400 dark:text-purple-600 text-xl" />
        </div>
      </div>
    )
  };

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-12 border border-neutral-200 dark:border-neutral-700 text-center">
      {/* Illustration */}
      <div className="mb-8">
        {illustrations[config.illustration]}
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto">
        <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-3">
          {config.title}
        </h3>
        <p className="text-neutral-600 dark:text-neutral-400 mb-8 leading-relaxed">
          {config.description}
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-3">
          {action && (
            <Button
              type={action.type || 'primary'}
              icon={action.icon}
              onClick={action.onClick}
              size="large"
              className="w-full sm:w-auto"
            >
              {action.label}
            </Button>
          )}
          
          {secondaryAction && (
            <Button
              icon={secondaryAction.icon}
              onClick={secondaryAction.onClick}
              size="large"
              className="w-full sm:w-auto"
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>

        {/* Helpful tips based on type */}
        {type === 'no-data' && (
          <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              💡 Để có dữ liệu hiển thị:
            </h4>
            <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
              <li>• Đảm bảo có đơn hàng trong hệ thống</li>
              <li>• Kiểm tra khoảng thời gian đã chọn</li>
              <li>• Thử mở rộng phạm vi ngày tháng</li>
            </ul>
          </div>
        )}

        {type === 'no-results' && (
          <div className="mt-8 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <h4 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-2">
              🔍 Thử điều chỉnh:
            </h4>
            <ul className="text-sm text-orange-700 dark:text-orange-300 space-y-1">
              <li>• Mở rộng khoảng thời gian</li>
              <li>• Xóa một số bộ lọc</li>
              <li>• Sử dụng từ khóa khác</li>
            </ul>
          </div>
        )}

        {type === 'first-time' && (
          <div className="mt-8 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <h4 className="text-sm font-medium text-green-800 dark:text-green-200 mb-2">
              🚀 Tính năng Analytics:
            </h4>
            <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
              <li>• Theo dõi doanh thu theo thời gian</li>
              <li>• Phân tích trạng thái đơn hàng</li>
              <li>• Xem hoạt động hàng ngày</li>
              <li>• Xuất báo cáo chi tiết</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyState;