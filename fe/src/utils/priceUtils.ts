import { ProductVariant } from '@/types/product.types';

export interface PriceInfo {
  minPrice: number;
  maxPrice: number;
  priceText: string;
  basePrice: number;
}

export interface ProductPricingData {
  actualPrice?: number;
  actualCompareAtPrice?: number;
  discountPercentage?: number;
  price: number;
  compareAtPrice?: number;
  variants?: ProductVariant[];
}

/**
 * Tính toán khoảng giá từ variants hoặc giá cơ bản
 */
export const calculatePriceRange = (
  basePrice: number,
  variants?: ProductVariant[],
  compareAtPrice?: number
): PriceInfo => {
  if (variants && variants.length > 0) {
    const prices = variants.map((variant) => variant.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    return {
      minPrice,
      maxPrice,
      priceText:
        minPrice === maxPrice
          ? `${minPrice.toLocaleString('vi-VN')}đ`
          : `Từ ${minPrice.toLocaleString('vi-VN')}đ`,
      basePrice: minPrice,
    };
  }

  // Use basePrice as is - no fallback needed since /products API handles variant pricing
  const actualPrice = basePrice;

  return {
    minPrice: actualPrice,
    maxPrice: actualPrice,
    priceText: `${actualPrice.toLocaleString('vi-VN')}đ`,
    basePrice: actualPrice,
  };
};

/**
 * Format giá tiền theo định dạng Việt Nam
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

/**
 * Tính phần trăm giảm giá
 */
export const calculateDiscountPercentage = (
  originalPrice: number,
  salePrice: number
): number => {
  if (originalPrice <= salePrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
};

/**
 * UNIFIED PRICING LOGIC - Hàm thống nhất để tính giá và discount cho tất cả components
 * Ưu tiên sử dụng actualPrice/actualCompareAtPrice từ API (deals), 
 * fallback về price/compareAtPrice thông thường (shop, home, etc.)
 */
export const calculateUnifiedPricing = (data: ProductPricingData) => {
  // 1. Tính giá hiển thị
  const priceInfo = data.actualPrice 
    ? {
        minPrice: data.actualPrice,
        maxPrice: data.actualPrice,
        priceText: `${data.actualPrice.toLocaleString('vi-VN')}đ`,
        basePrice: data.actualPrice,
      }
    : calculatePriceRange(data.price, data.variants);

  // 2. Tính giá so sánh (compareAtPrice)
  const effectiveCompareAtPrice = data.actualCompareAtPrice !== undefined 
    ? data.actualCompareAtPrice 
    : data.compareAtPrice;

  // 3. Tính discount percentage
  const discount = data.discountPercentage !== undefined
    ? Math.round(data.discountPercentage)
    : effectiveCompareAtPrice && effectiveCompareAtPrice > priceInfo.basePrice
      ? calculateDiscountPercentage(effectiveCompareAtPrice, priceInfo.basePrice)
      : 0;

  // 4. Kiểm tra có discount hay không
  const hasDiscount = effectiveCompareAtPrice && effectiveCompareAtPrice > priceInfo.basePrice;

  return {
    priceInfo,
    effectiveCompareAtPrice,
    discount,
    hasDiscount,
    // For debugging
    debug: {
      actualPrice: data.actualPrice,
      actualCompareAtPrice: data.actualCompareAtPrice,
      discountPercentage: data.discountPercentage,
      calculatedDiscount: discount,
      source: data.actualPrice ? 'API (deals)' : 'variants/product'
    }
  };
};
