import React from 'react';

interface HighlightBoxProps {
  children: React.ReactNode;
  variant?: 'info' | 'warning' | 'success' | 'danger';
  icon?: React.ReactNode;
  title?: string;
  className?: string;
}

const HighlightBox: React.FC<HighlightBoxProps> = ({
  children,
  variant = 'info',
  icon,
  title,
  className = ''
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'info':
        return {
          container: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
          icon: 'text-blue-500',
          title: 'text-blue-800 dark:text-blue-300',
          content: 'text-blue-700 dark:text-blue-200'
        };
      case 'warning':
        return {
          container: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
          icon: 'text-yellow-500',
          title: 'text-yellow-800 dark:text-yellow-300',
          content: 'text-yellow-700 dark:text-yellow-200'
        };
      case 'success':
        return {
          container: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
          icon: 'text-green-500',
          title: 'text-green-800 dark:text-green-300',
          content: 'text-green-700 dark:text-green-200'
        };
      case 'danger':
        return {
          container: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
          icon: 'text-red-500',
          title: 'text-red-800 dark:text-red-300',
          content: 'text-red-700 dark:text-red-200'
        };
      default:
        return {
          container: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
          icon: 'text-blue-500',
          title: 'text-blue-800 dark:text-blue-300',
          content: 'text-blue-700 dark:text-blue-200'
        };
    }
  };

  const styles = getVariantStyles();

  const defaultIcon = (
    <svg
      className={`w-5 h-5 ${styles.icon}`}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );

  return (
    <div className={`p-4 border rounded-lg ${styles.container} ${className}`}>
      {(icon || title) && (
        <div className="flex items-center mb-3">
          {icon && <div className="mr-2">{icon}</div>}
          {!icon && (title) && <div className="mr-2">{defaultIcon}</div>}
          {title && (
            <h4 className={`font-semibold ${styles.title}`}>
              {title}
            </h4>
          )}
        </div>
      )}
      <div className={`${styles.content} leading-relaxed`}>
        {children}
      </div>
    </div>
  );
};

export default HighlightBox;