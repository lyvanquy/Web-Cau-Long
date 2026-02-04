import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import Badge from '../common/Badge';
import { productApi } from '@/services/productApi';

interface EnhancedRelatedProductsProps {
  productId: string;
}

// Enhanced Product Card với thông tin thông minh
const EnhancedProductCard: React.FC<{
  product: any;
  showSource?: boolean;
  showMatchedSpec?: boolean;
}> = ({ product, showSource = false, showMatchedSpec = false }) => {
  
  const { t } = useTranslation();
  
  const getSourceBadge = (source: string, reason?: string) => {
    const badges: Record<string, { text: string; color: string; icon: string }> = {
      related: { 
        text: t('product.recommendations.badges.related'), 
        color: 'bg-blue-500', 
        icon: '🔗' 
      },
      youmightlike: { 
        text: t('product.recommendations.badges.youmightlike'), 
        color: 'bg-green-500', 
        icon: '🔥' 
      },
      brand: { 
        text: t('product.recommendations.badges.brand'), 
        color: 'bg-purple-500', 
        icon: '🏆' 
      },
      specs: { 
        text: t('product.recommendations.badges.specs'), 
        color: 'bg-orange-500', 
        icon: '⚙️' 
      }
    };
    
    const badge = badges[source] || { text: t('product.name', 'Product'), color: 'bg-gray-500', icon: '📦' };
    
    return (
      <div 
        className={`absolute top-2 left-2 ${badge.color} text-white text-xs px-2 py-1 rounded-full flex items-center shadow-sm z-10`}
        title={reason}
      >
        <span className="mr-1">{badge.icon}</span>
        {badge.text}
      </div>
    );
  };

  return (
    <Link 
      to={`/products/${product.slug || product.id}`}
      className="relative block bg-white dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group text-inherit no-underline"
    >
      {/* Source badge */}
      {showSource && getSourceBadge(product.source, product.reason)}
      
      {/* Product content */}
      <div className="p-4">
        {/* Product image */}
        <div className="aspect-square mb-3 bg-gray-50 rounded-lg overflow-hidden">
          <img
            src={product.thumbnail || '/images/placeholder-product.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        
        {/* Product info */}
        <h4 className="font-semibold text-sm text-neutral-800 dark:text-neutral-200 line-clamp-2 mb-2">
          {product.name}
        </h4>
        
        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex flex-col">
            <span className="font-bold text-primary-600 dark:text-primary-400 text-sm">
              {parseFloat(product.price || 0).toLocaleString('vi-VN')}đ
            </span>
            {product.compareAtPrice && parseFloat(product.compareAtPrice) > parseFloat(product.price || 0) && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 line-through">
                  {parseFloat(product.compareAtPrice).toLocaleString('vi-VN')}đ
                </span>
                {product.discountPercentage && (
                  <span className="text-xs bg-red-100 text-red-600 px-1 rounded">
                    -{Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>
            )}
          </div>
          {product.ratings && (
            <div className="flex items-center text-xs text-gray-500">
              <span className="text-yellow-400 mr-1">★</span>
              {product.ratings.average} ({product.ratings.count})
            </div>
          )}
        </div>
        
        {/* Matched specification */}
        {showMatchedSpec && product.matchedSpec && (
          <div className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Khớp: {product.matchedSpec}
          </div>
        )}
        
        {/* Specs similarity indicator cho related products */}
        {product.specsScore !== undefined && (
          <div className="mt-2 flex items-center text-xs">
            <div className="flex items-center mr-3">
              <span className="text-blue-600 dark:text-blue-400 mr-1">📊</span>
              <span className="text-gray-600 dark:text-gray-400">
                {t('product.recommendations.indicators.specsMatch')}: {Math.round(product.specsScore * 100)}%
              </span>
            </div>
            {product.priceDiff !== undefined && (
              <div className="flex items-center">
                <span className="text-green-600 dark:text-green-400 mr-1">💰</span>
                <span className="text-gray-600 dark:text-gray-400">
                  {t('product.recommendations.indicators.priceDiff')}: {product.priceDiff.toLocaleString('vi-VN')}đ
                </span>
              </div>
            )}
          </div>
        )}

        {/* Price range indicator cho youmightlike products */}
        {product.priceRange && product.priceRange.isInRange && (
          <div className="mt-2 flex items-center text-xs">
            <span className="text-green-600 dark:text-green-400 mr-1">💸</span>
            <span className="text-gray-600 dark:text-gray-400">
              {t('product.recommendations.indicators.samePrice')}
            </span>
          </div>
        )}

        {/* Recommendation reason */}
        {product.reason && !product.specsScore && !product.priceRange && (
          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 italic">
            {product.reason}
          </div>
        )}
      </div>
    </Link>
  );
};

const EnhancedRelatedProducts: React.FC<EnhancedRelatedProductsProps> = ({ productId }) => {
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollRef2 = useRef<HTMLDivElement>(null);
  const { data: relatedData, isLoading, error } = productApi.useGetRelatedProductsQuery({
    productId,
    version: 'v2',
    limit1: 6,
    limit2: 8
  }, {
    skip: !productId,
  });

  const relatedProducts = relatedData?.data?.relatedProducts?.data || relatedData?.data?.relatedProducts || [];
  const youMightLike = relatedData?.data?.youMightLike?.data || relatedData?.data?.youMightLike || [];
  const meta = relatedData?.meta || {};

  // Debug logging
  if (relatedData && !isLoading) {
    console.log('🔍 EnhancedRelatedProducts Final Data:', {
      productId,
      isLoading,
      error,
      relatedData,
      'relatedData.data': relatedData?.data,
      'relatedData.data keys': Object.keys(relatedData?.data || {}),
      'relatedProducts array': relatedProducts,
      'youMightLike array': youMightLike,
      'relatedProducts length': relatedProducts?.length,
      'youMightLike length': youMightLike?.length
    });
    
    // Also log the raw arrays
    console.log('📦 Raw relatedProducts:', relatedData?.data?.relatedProducts);
    console.log('📦 Raw youMightLike:', relatedData?.data?.youMightLike);
    
    // Force show debug for List 2
    console.log('🚨 LIST 2 DEBUG:', {
      'youMightLike exists': !!youMightLike,
      'youMightLike length': youMightLike?.length,
      'youMightLike sample': youMightLike?.[0]
    });
  }

  const scrollLeft = (scrollContainer: React.RefObject<HTMLDivElement>) => {
    if (scrollContainer.current) {
      scrollContainer.current.scrollBy({
        left: -312, // w-72 (288px) + gap-6 (24px) = 312px
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = (scrollContainer: React.RefObject<HTMLDivElement>) => {
    if (scrollContainer.current) {
      scrollContainer.current.scrollBy({
        left: 312, // w-72 (288px) + gap-6 (24px) = 312px
        behavior: 'smooth'
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error) {
    console.error('❌ EnhancedRelatedProducts Error:', error);
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Không thể tải sản phẩm gợi ý</p>
        <p className="text-sm">Error: {JSON.stringify(error)}</p>
      </div>
    );
  }

  if (relatedProducts.length === 0 && youMightLike.length === 0) {
    return null; // Không hiển thị gì khi không có sản phẩm gợi ý
  }

  // Render function cho carousel với scroll
  const renderProductCarousel = (
    products: any[], 
    scrollContainer: React.RefObject<HTMLDivElement>,
    showSource: boolean = true,
    showMatchedSpec: boolean = false
  ) => {
    if (products.length === 0) return null;

    return (
      <div className="relative">
        {/* Left Arrow */}
        <button 
          onClick={() => scrollLeft(scrollContainer)}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
        >
          <svg className="w-4 h-4 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Products Container với padding cho arrows */}
        <div className="mx-12">
          <div 
            ref={scrollContainer}
            className="flex overflow-x-auto scrollbar-hide gap-6 pb-4 scroll-smooth select-none"
            style={{ 
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch',
              scrollSnapType: 'x proximity',
              overflowX: 'auto'
            }}
          >
            {products.map((product: any) => (
              <div 
                key={product.id} 
                className="flex-none w-72 cursor-pointer"
                style={{ 
                  touchAction: 'pan-x',
                  scrollSnapAlign: 'start',
                  pointerEvents: 'auto'
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  const container = scrollContainer.current;
                  if (!container) return;

                  const startX = e.pageX;
                  const scrollLeft = container.scrollLeft;
                  let isDragging = false;

                  const handleMouseMove = (e: MouseEvent) => {
                    isDragging = true;
                    const x = e.pageX;
                    const walk = (x - startX) * 1.5; // Multiplier for scroll speed
                    container.scrollLeft = scrollLeft - walk;
                  };

                  const handleMouseUp = (e: MouseEvent) => {
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                    
                    // Nếu không drag, cho phép click vào sản phẩm
                    if (!isDragging) {
                      const link = e.target as HTMLElement;
                      const productLink = link.closest('a');
                      if (productLink) {
                        productLink.click();
                      }
                    }
                  };

                  document.addEventListener('mousemove', handleMouseMove);
                  document.addEventListener('mouseup', handleMouseUp);
                }}
              >
                <EnhancedProductCard 
                  product={product}
                  showSource={showSource}
                  showMatchedSpec={showMatchedSpec}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Arrow */}
        <button 
          onClick={() => scrollRight(scrollContainer)}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-lg rounded-full p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
        >
          <svg className="w-4 h-4 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* List 1: Sản phẩm liên quan */}
      {relatedProducts.length > 0 && (
        <div>
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              {t('product.recommendations.relatedProducts.title')}
            </h3>
            <div className="w-16 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 mx-auto rounded-full"></div>
          </div>
          {renderProductCarousel(relatedProducts, scrollRef, true, true)}
        </div>
      )}

      {/* List 2: Bạn có thể thích */}
      {youMightLike.length > 0 && (
        <div>
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-neutral-800 dark:text-neutral-100 mb-4">
              {t('product.recommendations.youMightLike.title')}
            </h3>
            <div className="w-16 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 mx-auto rounded-full"></div>
          </div>
          {renderProductCarousel(youMightLike, scrollRef2, true, false)}
        </div>
      )}
    </div>
  );
};

export default EnhancedRelatedProducts;