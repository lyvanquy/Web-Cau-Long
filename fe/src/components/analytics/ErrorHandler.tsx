import React, { useState, useEffect } from 'react';
import { Button, Alert } from 'antd';
import { ReloadOutlined, WifiOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

interface ErrorHandlerProps {
  error: any;
  onRetry?: () => void;
  retryable?: boolean;
  title?: string;
  children?: React.ReactNode;
}

const ErrorHandler: React.FC<ErrorHandlerProps> = ({
  error,
  onRetry,
  retryable = true,
  title = "Lỗi tải dữ liệu",
  children
}) => {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto retry when coming back online
  useEffect(() => {
    if (isOnline && retryCount > 0 && onRetry) {
      handleRetry();
    }
  }, [isOnline]);

  const handleRetry = async () => {
    if (!onRetry) return;
    
    setIsRetrying(true);
    setRetryCount(prev => prev + 1);
    
    try {
      await onRetry();
    } catch (err) {
      console.error('Retry failed:', err);
    } finally {
      setIsRetrying(false);
    }
  };

  // Parse error details
  const getErrorDetails = () => {
    if (!error) return { type: 'unknown', message: 'Lỗi không xác định' };

    // Network errors
    if (error.name === 'NetworkError' || error.code === 'NETWORK_ERROR') {
      return {
        type: 'network',
        message: 'Không thể kết nối đến server',
        icon: '🌐',
        color: 'warning'
      };
    }

    // Timeout errors
    if (error.code === 'TIMEOUT' || error.message?.includes('timeout')) {
      return {
        type: 'timeout',
        message: 'Timeout - Server phản hồi quá chậm',
        icon: '⏱️',
        color: 'warning'
      };
    }

    // API errors
    if (error.status) {
      switch (error.status) {
        case 401:
          return {
            type: 'auth',
            message: 'Phiên đăng nhập hết hạn',
            icon: '🔐',
            color: 'error'
          };
        case 403:
          return {
            type: 'permission',
            message: 'Không có quyền truy cập',
            icon: '🚫',
            color: 'error'
          };
        case 404:
          return {
            type: 'notfound',
            message: 'Không tìm thấy dữ liệu',
            icon: '🔍',
            color: 'warning'
          };
        case 500:
          return {
            type: 'server',
            message: 'Lỗi server nội bộ',
            icon: '⚡',
            color: 'error'
          };
        default:
          return {
            type: 'api',
            message: `Lỗi API (${error.status})`,
            icon: '🔌',
            color: 'error'
          };
      }
    }

    // Default error
    return {
      type: 'unknown',
      message: error.message || 'Đã xảy ra lỗi không xác định',
      icon: '❌',
      color: 'error'
    };
  };

  const errorDetails = getErrorDetails();

  // If custom children provided, render them
  if (children) {
    return <div>{children}</div>;
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-6 border border-neutral-200 dark:border-neutral-700">
      {/* Error Alert */}
      <Alert
        message={title}
        description={
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">{errorDetails.icon}</span>
              <span>{errorDetails.message}</span>
            </div>
            
            {/* Connection status */}
            {!isOnline && (
              <div className="flex items-center space-x-2 text-orange-600 dark:text-orange-400">
                <WifiOutlined />
                <span className="text-sm">Mất kết nối internet</span>
              </div>
            )}

            {/* Retry count */}
            {retryCount > 0 && (
              <div className="text-sm text-neutral-500 dark:text-neutral-400">
                Đã thử lại {retryCount} lần
              </div>
            )}

            {/* Error details for development */}
            {process.env.NODE_ENV === 'development' && error && (
              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-neutral-500 dark:text-neutral-400">
                  Chi tiết lỗi (Development)
                </summary>
                <pre className="text-xs text-neutral-400 dark:text-neutral-500 mt-2 p-2 bg-neutral-100 dark:bg-neutral-700 rounded overflow-auto">
                  {JSON.stringify(error, null, 2)}
                </pre>
              </details>
            )}
          </div>
        }
        type={errorDetails.color as any}
        showIcon
        icon={<ExclamationCircleOutlined />}
        className="mb-4"
      />

      {/* Action buttons */}
      <div className="flex justify-center space-x-3">
        {retryable && onRetry && (
          <Button
            icon={<ReloadOutlined />}
            onClick={handleRetry}
            loading={isRetrying}
            type="primary"
            disabled={!isOnline}
          >
            {isRetrying ? 'Đang thử lại...' : 'Thử lại'}
          </Button>
        )}

        {errorDetails.type === 'auth' && (
          <Button onClick={() => window.location.href = '/login'}>
            Đăng nhập lại
          </Button>
        )}

        <Button onClick={() => window.location.reload()}>
          Refresh trang
        </Button>
      </div>

      {/* Helpful tips */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
          💡 Gợi ý khắc phục:
        </h4>
        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          {errorDetails.type === 'network' && (
            <>
              <li>• Kiểm tra kết nối internet</li>
              <li>• Thử refresh trang sau vài giây</li>
            </>
          )}
          {errorDetails.type === 'timeout' && (
            <>
              <li>• Server đang bận, vui lòng thử lại sau</li>
              <li>• Kiểm tra kết nối mạng</li>
            </>
          )}
          {errorDetails.type === 'auth' && (
            <>
              <li>• Đăng nhập lại để tiếp tục</li>
              <li>• Xóa cache và cookie nếu cần</li>
            </>
          )}
          {errorDetails.type === 'permission' && (
            <li>• Liên hệ admin để cấp quyền truy cập</li>
          )}
          {errorDetails.type === 'server' && (
            <>
              <li>• Lỗi từ server, vui lòng thử lại sau</li>
              <li>• Liên hệ support nếu lỗi tiếp diễn</li>
            </>
          )}
        </ul>
      </div>
    </div>
  );
};

export default ErrorHandler;