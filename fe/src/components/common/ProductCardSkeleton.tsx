import React from 'react';

const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-neutral-800 rounded-lg shadow-md overflow-hidden animate-pulse">
      {/* Image skeleton */}
      <div className="aspect-square bg-neutral-200 dark:bg-neutral-700"></div>
      
      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        {/* Title skeleton */}
        <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-3/4"></div>
        
        {/* Price skeleton */}
        <div className="flex items-center space-x-2">
          <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-16"></div>
          <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-12"></div>
        </div>
        
        {/* Rating skeleton */}
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-3 w-3 bg-neutral-200 dark:bg-neutral-700 rounded"></div>
            ))}
          </div>
          <div className="h-3 bg-neutral-200 dark:bg-neutral-700 rounded w-8"></div>
        </div>
        
        {/* Button skeleton */}
        <div className="h-8 bg-neutral-200 dark:bg-neutral-700 rounded w-full"></div>
      </div>
    </div>
  );
};

export default ProductCardSkeleton;