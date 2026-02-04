import React from 'react';

interface SectionHeaderProps {
  title: string;
  icon: React.ReactNode;
  subtitle?: string;
  className?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon,
  subtitle,
  className = ''
}) => {
  return (
    <div className={`flex items-start gap-4 mb-6 ${className}`}>
      <div className="flex-shrink-0 w-10 h-10 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
        <div className="text-primary-600 dark:text-primary-400">
          {icon}
        </div>
      </div>
      <div className="flex-1">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default SectionHeader;