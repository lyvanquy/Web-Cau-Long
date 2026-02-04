import { useEffect } from 'react';

/**
 * Hook để cleanup Buy Now data sau khi hoàn thành giao dịch
 */
export const useBuyNowCleanup = () => {
  const cleanupBuyNowData = () => {
    sessionStorage.removeItem('buyNowItem');
    sessionStorage.removeItem('buyNowAction');
    console.log('🧹 Buy Now data cleaned from sessionStorage');
  };

  return { cleanupBuyNowData };
};