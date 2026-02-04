import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useGetBestSellersQuery } from '@/services/productApi';
import ProductCard from '@/components/features/ProductCard';
import ProductCardSkeleton from '@/components/common/ProductCardSkeleton';
import Select from '@/components/common/Select';
import Pagination from '@/components/common/Pagination';
import { useTranslation } from 'react-i18next';

const BestSellersPage: React.FC = () => {
  const { t } = useTranslation();
  const [sortOption, setSortOption] = useState('popular');
  const [period, setPeriod] = useState<'week' | 'month' | 'year'>('month');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 16;

  // Get best selling products
  const {
    data: productsData,
    isLoading,
    error,
    refetch,
  } = useGetBestSellersQuery({
    limit: 100, // Get more data for client-side pagination and sorting
    period,
  });


  // Sort options
  const sortOptions = [
    { value: 'popular', label: t('bestSellers.sort.popular') },
    { value: 'price_asc', label: t('bestSellers.sort.priceAsc') },
    { value: 'price_desc', label: t('bestSellers.sort.priceDesc') },
    { value: 'newest', label: t('bestSellers.sort.newest') },
  ];

  // Period options
  const periodOptions = [
    { value: 'week', label: t('bestSellers.period.week') },
    { value: 'month', label: t('bestSellers.period.month') },
    { value: 'year', label: t('bestSellers.period.year') },
  ];

  // Safe data processing
  let productsArray: any[] = [];
  
  if (Array.isArray(productsData)) {
    productsArray = productsData;
  } else if (productsData?.data) {
    if (Array.isArray(productsData.data)) {
      productsArray = productsData.data;
    } else if (productsData.data.products && Array.isArray(productsData.data.products)) {
      productsArray = productsData.data.products;
    }
  }

  // Client-side sorting
  const sortedProducts = (productsArray || []).slice().sort((a, b) => {
    if (!a || !b) return 0;
    
    switch (sortOption) {
      case 'popular':
        // Sort by total_sold, then by order_count, then by rating
        const aSold = a.total_sold || 0;
        const bSold = b.total_sold || 0;
        if (aSold !== bSold) return bSold - aSold;
        
        const aOrders = a.order_count || 0;
        const bOrders = b.order_count || 0;
        if (aOrders !== bOrders) return bOrders - aOrders;
        
        const aRating = a.ratings?.average || 0;
        const bRating = b.ratings?.average || 0;
        return bRating - aRating;
        
      case 'price_asc':
        return (a.price || 0) - (b.price || 0);
      case 'price_desc':
        return (b.price || 0) - (a.price || 0);
      case 'newest':
        const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bDate - aDate;
      default:
        return 0;
    }
  });

  // Pagination
  const totalProducts = sortedProducts?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalProducts / limit));
  const startIndex = (currentPage - 1) * limit;
  const endIndex = startIndex + limit;
  const currentProducts = (sortedProducts || []).slice(startIndex, endIndex);

  const handleSortChange = (value: string) => {
    setSortOption(value);
    setCurrentPage(1);
  };

  const handlePeriodChange = (value: string) => {
    setPeriod(value as 'week' | 'month' | 'year');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-neutral-200 dark:bg-neutral-700 rounded-xl h-48 mb-12 animate-pulse"></div>
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <div className="h-4 bg-neutral-200 dark:bg-neutral-700 rounded w-48 mb-4 md:mb-0 animate-pulse"></div>
          <div className="h-10 bg-neutral-200 dark:bg-neutral-700 rounded w-48 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 16 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4">
          {t('bestSellers.error.title')}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400 mb-6">
          {t('bestSellers.error.message')}
        </p>
        <button
          onClick={() => refetch?.()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
        >
          {t('common.tryAgain')}
        </button>
      </div>
    );
  }

  return (
    <>
      {/* SEO Meta Tags */}
      <Helmet>
        <title>{t('bestSellers.seo.title')} | BadmintonShop</title>
        <meta name="description" content={t('bestSellers.seo.description')} />
        <meta name="keywords" content={t('bestSellers.seo.keywords')} />
        <meta property="og:title" content={t('bestSellers.seo.title')} />
        <meta property="og:description" content={t('bestSellers.seo.description')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={window.location.href} />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="container mx-auto px-4 py-8">
        {/* Hero section */}
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl p-8 mb-12 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-bold mb-4">{t('bestSellers.title')}</h1>
            <p className="text-lg max-w-2xl mx-auto mb-6">
              {t('bestSellers.description')}
            </p>
            <div className="inline-flex items-center bg-white text-amber-600 font-bold py-3 px-6 rounded-full text-lg">
              <span className="mr-2">🏆</span>
              {t('bestSellers.badge')}
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {totalProducts}
              </span>
            </div>
          </div>
        </div>

        {/* Period and Sort controls */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <p className="text-neutral-600 dark:text-neutral-400 mb-4 md:mb-0">
            {totalProducts > 0
              ? t('bestSellers.results.showing', { 
                  showing: currentProducts?.length || 0, 
                  total: totalProducts 
                })
              : t('bestSellers.results.noProductsFound')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <div className="w-full sm:w-48">
              <Select
                options={periodOptions}
                value={period}
                onChange={handlePeriodChange}
                placeholder="Period"
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                options={sortOptions}
                value={sortOption}
                onChange={handleSortChange}
                placeholder={t('bestSellers.results.sortPlaceholder')}
              />
            </div>
          </div>
        </div>

        {/* Products grid */}
        {totalProducts === 0 ? (
          <div className="text-center py-12 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12 mx-auto text-neutral-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300 mb-2">
              {t('bestSellers.empty.title')}
            </h3>
            <p className="text-neutral-500 dark:text-neutral-400 mb-6">
              {t('bestSellers.empty.message')}
            </p>
            <button
              onClick={() => refetch?.()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              {t('common.refresh')}
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {(currentProducts || []).map((product, index) => {
                if (!product || !product.id) {
                  console.warn('Invalid product at index:', index, product);
                  return null;
                }

                // Add best seller badge
                const productWithBadge = {
                  ...product,
                  isBestSeller: true,
                  total_sold: product.total_sold || 0,
                  order_count: product.order_count || 0
                };

                return (
                  <ProductCard 
                    key={product.id} 
                    {...productWithBadge}
                  />
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default BestSellersPage;
