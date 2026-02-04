import React, { Component, ReactNode } from 'react';
import { Button } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: any;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
    this.props.onError?.(error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-lg p-8 border border-red-200 dark:border-red-800 text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">💥</div>
            <h3 className="text-xl font-bold text-neutral-800 dark:text-neutral-100 mb-2">
              Oops! Có lỗi xảy ra
            </h3>
            <p className="text-neutral-600 dark:text-neutral-400 mb-4">
              Không thể hiển thị component này. Vui lòng thử lại.
            </p>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left bg-red-50 dark:bg-red-900/20 p-4 rounded-lg mb-4">
                <summary className="cursor-pointer text-sm font-medium text-red-700 dark:text-red-300 mb-2">
                  Chi tiết lỗi (Development)
                </summary>
                <pre className="text-xs text-red-600 dark:text-red-400 overflow-auto">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
          
          <div className="flex justify-center space-x-3">
            <Button 
              icon={<ReloadOutlined />} 
              onClick={this.handleRetry}
              type="primary"
            >
              Thử lại
            </Button>
            <Button 
              onClick={() => window.location.reload()}
            >
              Refresh trang
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;