import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useGetProductsQuery } from '@/services/productApi';
import ProductCard from '@/components/features/ProductCard';
import ProductCardSkeleton from '@/components/common/ProductCardSkeleton';
import Select from '@/components/common/Select';
import Pagination from '@/components/common/Pagination';
import { useTranslation } from 'react-i18next';
import { calculatePriceRange } from '@/utils/priceUtils';

const NewArrivalsPage: React.FC = () => {
  const { t } = useTranslation();
  const [sortOption, setSortOption] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 16;

  // API call with safe destructuring - use products API with newest sort like Shop
  const queryResult = useGetProductsQuery({ 
    sort: 'newest',
    limit: 100 
  });
  const { data: productsData, isLoading = false, error, refetch } = queryResult || {};

  console.log('🔍 NewArrivalsPage Debug:', {
    queryResult,
    productsData,
    isLoading,
    error,
    'typeof productsData': typeof productsData
  });

  // Sort options
  const sortOptions = [
    { value: 'newest', label: t('newArrivals.sort.newest') },
    { value: 'price_asc', label: t('newArrivals.sort.priceAsc') },
    { value: 'price_desc', label: t('newArrivals.sort.priceDesc') },
    { value: 'popular', label: t('newArrivals.sort.popular') },
    { value: 'discount', label: t('newArrivals.sort.discount') },
    { value: 'rating', label: t('newArrivals.sort.rating') },
  ];

  // Enhanced safe data processing - /products API returns paginated structure
  let productsArray: any[] = [];
  
  if (Array.isArray(productsData)) {
    productsArray = productsData;
  } else if (productsData?.data) {
    if (Array.isArray(productsData.data)) {
      productsArray = productsData.data;
    } else if (productsData.data.products && Array.isArray(productsData.data.products)) {
      // /products API returns: { data: { products: [...], total, page, etc } }
      productsArray = productsData.data.products;
    }
  }
  
  console.log('🔍 Processing results:', {
    'finalProductsData type': typeof productsData,
    'productsData?.data type': typeof productsData?.data,
    productsArray,
    'productsArray length': productsArray?.length || 0,
    'Array.isArray(productsArray)': Array.isArray(productsArray)
  });

  
  // Client-side sorting using calculatePriceRange utility
  const sortedProducts = (productsArray || []).slice().sort((a, b) => {
    if (!a || !b) return 0;
    
    const aPricing = calculatePriceRange(a.price, a.variants, a.compareAtPrice);
    const bPricing = calculatePriceRange(b.price, b.variants, b.compareAtPrice);
    
    switch (sortOption) {
      case 'newest':
        const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bDate - aDate;
      case 'price_asc':
        return aPricing.basePrice - bPricing.basePrice;
      case 'price_desc':
        return bPricing.basePrice - aPricing.basePrice;
      case 'popular':
        return (b.ratings?.count || 0) - (a.ratings?.count || 0);
      case 'discount':
        const aDiscount = a.compareAtPrice && aPricing.basePrice ? 
          ((a.compareAtPrice - aPricing.basePrice) / a.compareAtPrice) * 100 : 0;
        const bDiscount = b.compareAtPrice && bPricing.basePrice ? 
          ((b.compareAtPrice - bPricing.basePrice) / b.compareAtPrice) * 100 : 0;
        return bDiscount - aDiscount;
      case 'rating':
        return (b.ratings?.average || 0) - (a.ratings?.average || 0);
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
  
  console.log('🔍 Pagination Debug:', {
    totalProducts,
    totalPages,
    currentPage,
    startIndex,
    endIndex,
    'currentProducts length': currentProducts?.length || 0,
    'sortedProducts length': sortedProducts?.length || 0
  });


  const handleSortChange = (value: string) => {
    setSortOption(value);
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
          {t('newArrivals.error.title')}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400 mb-6">
          {t('newArrivals.error.message')}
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

  console.log('🔍 About to render main content');
  
  return (
    <>
      {/* SEO Meta Tags */}
      <Helmet>
        <title>{t('newArrivals.seo.title')} | BadmintonShop</title>
        <meta name="description" content={t('newArrivals.seo.description')} />
        <meta name="keywords" content={t('newArrivals.seo.keywords')} />
        <meta property="og:title" content={t('newArrivals.seo.title')} />
        <meta property="og:description" content={t('newArrivals.seo.description')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={window.location.href} />
        <link rel="canonical" href={window.location.href} />
      </Helmet>

      <div className="container mx-auto px-4 py-8">

        {/* Hero section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-500 rounded-xl p-8 mb-12 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-bold mb-4">{t('newArrivals.title')}</h1>
            <p className="text-lg max-w-2xl mx-auto mb-6">
              {t('newArrivals.description')}
            </p>
            <div className="inline-flex items-center bg-white text-blue-600 font-bold py-3 px-6 rounded-full text-lg">
              <span className="mr-2">✨</span>
              {t('newArrivals.badge')}
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {totalProducts}
              </span>
            </div>
          </div>
        </div>

        {/* Sort and results count */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <p className="text-neutral-600 dark:text-neutral-400 mb-4 md:mb-0">
            {totalProducts > 0
              ? t('newArrivals.results.showing', { 
                  showing: currentProducts?.length || 0, 
                  total: totalProducts,
                  page: currentPage,
                  totalPages: totalPages
                })
              : t('newArrivals.results.noProductsFound')}
          </p>
          <div className="w-full md:w-48">
            <Select
              options={sortOptions}
              value={sortOption}
              onChange={handleSortChange}
              placeholder={t('newArrivals.results.sortPlaceholder')}
            />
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
              {t('newArrivals.empty.title')}
            </h3>
            <p className="text-neutral-500 dark:text-neutral-400 mb-6">
              {t('newArrivals.empty.message')}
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
                
                // Debug pricing for first few products
                if (index < 3) {
                  const priceInfo = calculatePriceRange(product.price, product.variants, product.compareAtPrice);
                  console.log(`🔍 Product ${product.name} pricing:`, {
                    'has variants': !!product.variants?.length,
                    'variants count': product.variants?.length || 0,
                    'product price': product.price,
                    'compareAtPrice': product.compareAtPrice,
                    'priceInfo BEFORE': calculatePriceRange(product.price, product.variants),
                    'priceInfo AFTER': priceInfo
                  });
                }
                
                return (
                  <ProductCard 
                    key={product.id} 
                    {...product}
                    isNew={true}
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

export default NewArrivalsPage;