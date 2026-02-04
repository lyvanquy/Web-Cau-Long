import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetCategoryTreeQuery } from '@/services/categoryApi';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { Category } from '@/types/category.types';

const CategoriesPage: React.FC = () => {
  const { t } = useTranslation();
  const { data: categoryResponse, isLoading, error } = useGetCategoryTreeQuery();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Extract categories from response
  const categories = Array.isArray(categoryResponse?.data) ? categoryResponse.data : [];
  
  // Only get parent categories (level 1)
  const parentCategories = categories.filter(cat => !cat.parentId);

  // Toggle expand/collapse for categories
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  // Calculate total products for parent category
  const getTotalProducts = (parent: Category): number => {
    const parentCount = parent.productCount || 0;
    const childrenCount = parent.children?.reduce((sum, child) => sum + (child.productCount || 0), 0) || 0;
    return parentCount + childrenCount;
  };

  // Get category icon based on name
  const getCategoryIcon = (categoryName: string) => {
    const name = categoryName.toLowerCase();
    if (name.includes('vợt') || name.includes('racket')) {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>
          <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z"/>
        </svg>
      );
    }
    if (name.includes('giày') || name.includes('shoe')) {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.86 10L17.59 8.73C17.46 8.6 17.27 8.54 17.08 8.56L14.5 8.81L13.69 7.31C13.38 6.69 12.72 6.35 12 6.35S10.62 6.69 10.31 7.31L9.5 8.81L6.92 8.56C6.73 8.54 6.54 8.6 6.41 8.73L5.14 10C4.59 10.55 4.59 11.45 5.14 12L6 12.86V18C6 19.1 6.9 20 8 20H16C17.1 20 18 19.1 18 18V12.86L18.86 12C19.41 11.45 19.41 10.55 18.86 10Z"/>
        </svg>
      );
    }
    if (name.includes('balo') || name.includes('bag')) {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17 6H15C15 4.34 13.66 3 12 3S9 4.34 9 6H7C5.9 6 5 6.9 5 8V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V8C19 6.9 18.1 6 17 6ZM12 5C12.55 5 13 5.45 13 6H11C11 5.45 11.45 5 12 5ZM17 19H7V8H9V10C9 10.55 9.45 11 10 11S11 10.55 11 10V8H13V10C13 10.55 13.45 11 14 11S15 10.55 15 10V8H17V19Z"/>
        </svg>
      );
    }
    if (name.includes('áo') || name.includes('clothing')) {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16 4H15.5L14 2H10L8.5 4H8C6.9 4 6 4.9 6 6V20C6 21.1 6.9 22 8 22H16C17.1 22 18 21.1 18 20V6C18 4.9 17.1 4 16 4Z"/>
        </svg>
      );
    }
    // Default category icon
    return (
      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
        <path d="M4 6H20V8H4V6ZM4 11H20V13H4V11ZM4 16H20V18H4V16Z"/>
      </svg>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-950">
        <div className="container mx-auto px-4 py-16">
          {/* Loading skeleton */}
          <div className="animate-pulse">
            {/* Header skeleton */}
            <div className="text-center mb-8">
              <div className="h-8 bg-neutral-300 dark:bg-neutral-700 rounded-lg w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-neutral-200 dark:bg-neutral-600 rounded w-48 mx-auto"></div>
            </div>
            
            {/* Search skeleton */}
            <div className="max-w-md mx-auto mb-12">
              <div className="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
            </div>
            
            {/* Categories skeleton */}
            <div className="space-y-8">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="h-6 bg-neutral-300 dark:bg-neutral-700 rounded w-8 mb-4"></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="p-6 bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-neutral-200 dark:bg-neutral-700 rounded-lg"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded mb-2"></div>
                            <div className="h-3 bg-neutral-100 dark:bg-neutral-600 rounded w-16"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-950">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center bg-white dark:bg-neutral-800 rounded-2xl p-8 border border-neutral-200 dark:border-neutral-700 shadow-lg">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 14.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">
              {t('categories.loading.error')}
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              {t('categories.loading.message')}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 font-medium"
            >
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900 dark:to-neutral-950">
      <div className="container mx-auto px-4 py-16">
        {/* Simple Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-4">
            {t('categories.pageTitle')}
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            Khám phá tất cả các danh mục sản phẩm cầu lông chất lượng cao của chúng tôi
          </p>
        </div>


        {parentCategories?.length === 0 ? (
          <div className="max-w-md mx-auto text-center bg-white dark:bg-neutral-800 rounded-2xl p-12 border border-neutral-200 dark:border-neutral-700 shadow-lg">
            <div className="w-20 h-20 bg-gradient-to-r from-neutral-200 to-neutral-300 dark:from-neutral-700 dark:to-neutral-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-neutral-500 dark:text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-neutral-700 dark:text-neutral-300 mb-4">
              Không có danh mục
            </h3>
            <p className="text-neutral-500 dark:text-neutral-400 mb-6">
              Hiện tại chưa có danh mục nào được tạo.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-neutral-800 shadow-sm">
            {/* Simple Horizontal Categories Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-0">
              {parentCategories.map((parent, index) => (
                <div key={parent.id} className="border-r border-neutral-200 dark:border-neutral-700 last:border-r-0">
                  {/* Parent Category Header - Simple */}
                  <div className="p-6 pb-4">
                    <h3 className="font-bold text-orange-500 dark:text-orange-400 uppercase text-sm tracking-wide mb-4">
                      {parent.name}
                    </h3>
                    
                    {/* Simple Subcategories List */}
                    <div className="space-y-2.5">
                      {parent.children && parent.children.length > 0 ? (
                        <>
                          {parent.children.map((child, childIndex) => (
                            <Link
                              key={child.id}
                              to={`/shop?category=${child.id}`}
                              className="block text-sm text-neutral-700 dark:text-neutral-300 hover:text-orange-500 dark:hover:text-orange-400 transition-colors duration-200"
                            >
                              {child.name}
                            </Link>
                          ))}
                          
                          {/* Simple "Xem thêm" link */}
                          <Link
                            to={`/shop?category=${parent.id}`}
                            className="block text-sm text-orange-500 dark:text-orange-400 hover:text-orange-600 dark:hover:text-orange-300 font-medium mt-3"
                          >
                            Xem thêm
                          </Link>
                        </>
                      ) : (
                        <Link 
                          to={`/shop?category=${parent.id}`}
                          className="block text-sm text-orange-500 dark:text-orange-400 hover:text-orange-600 dark:hover:text-orange-300"
                        >
                          Xem sản phẩm
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
