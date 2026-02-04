import React from 'react';

// === LOADING SPINNERS ===

interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'white' | 'neutral' | 'success' | 'error';
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ 
  size = 'md', 
  color = 'primary',
  className = '' 
}) => {
  const sizeClasses = {
    xs: 'h-3 w-3 border',
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-2',
    xl: 'h-12 w-12 border-4'
  };

  const colorClasses = {
    primary: 'border-primary-200 border-t-primary-600',
    white: 'border-white/20 border-t-white',
    neutral: 'border-neutral-200 border-t-neutral-600',
    success: 'border-green-200 border-t-green-600',
    error: 'border-red-200 border-t-red-600'
  };

  return (
    <div 
      className={`
        animate-spin rounded-full
        ${sizeClasses[size]}
        ${colorClasses[color]}
        ${className}
      `}
      role="status"
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

// === DOTS SPINNER ===

export const DotsSpinner: React.FC<SpinnerProps> = ({ 
  size = 'md', 
  color = 'primary',
  className = '' 
}) => {
  const sizeClasses = {
    xs: 'h-1 w-1',
    sm: 'h-1.5 w-1.5',
    md: 'h-2 w-2',
    lg: 'h-3 w-3',
    xl: 'h-4 w-4'
  };

  const colorClasses = {
    primary: 'bg-primary-600',
    white: 'bg-white',
    neutral: 'bg-neutral-600',
    success: 'bg-green-600',
    error: 'bg-red-600'
  };

  return (
    <div className={`flex space-x-1 ${className}`} role="status" aria-label="Loading">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`
            ${sizeClasses[size]}
            ${colorClasses[color]}
            rounded-full animate-pulse
          `}
          style={{
            animationDelay: `${i * 0.2}s`,
            animationDuration: '1s'
          }}
        />
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  );
};

// === PULSE LOADER ===

interface PulseLoaderProps {
  lines?: number;
  className?: string;
}

export const PulseLoader: React.FC<PulseLoaderProps> = ({ 
  lines = 3, 
  className = '' 
}) => {
  return (
    <div className={`animate-pulse space-y-3 ${className}`} role="status" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="flex space-x-4">
          <div className="rounded-full bg-neutral-200 dark:bg-neutral-700 h-10 w-10"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4"></div>
            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-1/2"></div>
          </div>
        </div>
      ))}
      <span className="sr-only">Loading content...</span>
    </div>
  );
};

// === SKELETON COMPONENTS ===

interface SkeletonProps {
  className?: string;
  rounded?: boolean;
}

export const Skeleton: React.FC<SkeletonProps> = ({ 
  className = '', 
  rounded = false 
}) => {
  return (
    <div 
      className={`
        animate-pulse bg-neutral-200 dark:bg-neutral-700
        ${rounded ? 'rounded-full' : 'rounded'}
        ${className}
      `}
      role="status" 
      aria-label="Loading"
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

// === FORM LOADING OVERLAY ===

interface FormLoadingOverlayProps {
  isLoading: boolean;
  message?: string;
  children: React.ReactNode;
}

export const FormLoadingOverlay: React.FC<FormLoadingOverlayProps> = ({
  isLoading,
  message = 'Processing...',
  children
}) => {
  return (
    <div className="relative">
      {children}
      {isLoading && (
        <div className="absolute inset-0 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm rounded-lg flex items-center justify-center z-50">
          <div className="text-center">
            <Spinner size="lg" />
            <p className="mt-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// === BUTTON LOADING STATE ===

interface LoadingButtonProps {
  loading: boolean;
  loadingText?: string;
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  variant?: 'primary' | 'secondary';
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({
  loading,
  loadingText = 'Loading...',
  children,
  onClick,
  disabled,
  className = '',
  variant = 'primary'
}) => {
  const variantClasses = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white',
    secondary: 'bg-neutral-200 hover:bg-neutral-300 text-neutral-900'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        relative inline-flex items-center justify-center px-6 py-3 rounded-lg
        font-medium transition-all duration-200 ease-out
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]}
        ${className}
      `}
    >
      {loading && (
        <Spinner 
          size="sm" 
          color={variant === 'primary' ? 'white' : 'neutral'} 
          className="mr-2" 
        />
      )}
      <span className={loading ? 'opacity-70' : ''}>
        {loading ? loadingText : children}
      </span>
    </button>
  );
};

// === PAGE LOADING COMPONENT ===

interface PageLoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export const PageLoading: React.FC<PageLoadingProps> = ({
  message = 'Loading...',
  fullScreen = false
}) => {
  const containerClasses = fullScreen 
    ? 'fixed inset-0 bg-white dark:bg-neutral-900' 
    : 'w-full h-64';

  return (
    <div className={`${containerClasses} flex items-center justify-center z-50`}>
      <div className="text-center">
        <div className="relative">
          <Spinner size="xl" className="mx-auto" />
          <div className="absolute inset-0 animate-ping">
            <Spinner size="xl" color="primary" className="mx-auto opacity-20" />
          </div>
        </div>
        <p className="mt-4 text-lg font-medium text-neutral-700 dark:text-neutral-300">
          {message}
        </p>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Please wait a moment...
        </p>
      </div>
    </div>
  );
};